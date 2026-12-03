import { createHash, randomBytes } from "node:crypto";
import Busboy from "busboy";
import bcrypt from "bcryptjs";
import { fileTypeFromBuffer } from "file-type";
import { MongoClient } from "mongodb";
import {
  findMatchingPostalLocation,
  formatDeliveryAddress,
  getDeliveryAddressError,
  getPostalCodeError,
} from "../shared/deliveryAddress.js";
import { getPostalCountry } from "../shared/postalCountries.js";

const SESSION_COOKIE = "gcf_session";
const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_FILE_SIZE = 3 * 1024 * 1024;
const MAX_MULTIPART_SIZE = 4 * 1024 * 1024;
const MAX_JSON_SIZE = 1024 * 1024;
const POSTAL_LOOKUP_CACHE_TTL_MS = 15 * 60 * 1000;
const postalLookupCache = new Map();
const ALLOWED_IMAGE_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(payload));
}

function fail(status, message) {
  throw new ApiError(status, message);
}

async function getPostalLocations(countryCode, postalCode) {
  const cacheKey = `${countryCode}:${postalCode.toUpperCase()}`;
  const cached = postalLookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.offices;

  let response;
  try {
    const lookupPostalCode = countryCode === "IN" ? postalCode : postalCode.toUpperCase();
    const lookupUrl = countryCode === "IN"
      ? `https://api.postalpincode.in/pincode/${encodeURIComponent(lookupPostalCode)}`
      : `https://api.zippopotam.us/${countryCode.toLowerCase()}/${encodeURIComponent(lookupPostalCode)}`;
    response = await fetch(lookupUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(6000),
    });
  } catch (error) {
    console.error("Postal code lookup failed:", error.message);
    fail(503, "Postal-code verification is temporarily unavailable. Please try again.");
  }
  if (response.status === 404) {
    fail(422, "No postal records were found for this code in the selected country.");
  }
  if (!response.ok) fail(503, "Postal-code verification is temporarily unavailable. Please try again.");

  let payload;
  try {
    payload = await response.json();
  } catch {
    fail(503, "Postal-code verification returned an invalid response. Please try again.");
  }

  let offices;
  if (countryCode === "IN") {
    const result = Array.isArray(payload) ? payload[0] : null;
    if (result?.Status !== "Success" || !Array.isArray(result.PostOffice)) {
      fail(422, "No postal records were found for this code in the selected country.");
    }

    offices = result.PostOffice
      .filter((office) => office && office.DeliveryStatus === "Delivery" && typeof office.Name === "string")
      .map((office, index) => ({
        id: `${index}`,
        name: office.Name.trim(),
        district: typeof office.District === "string" ? office.District.trim() : "",
        block: typeof office.Block === "string" ? office.Block.trim() : "",
        division: typeof office.Division === "string" ? office.Division.trim() : "",
        state: typeof office.State === "string" ? office.State.trim() : "",
        countryCode,
        deliveryStatus: "Delivery",
      }))
      .filter((office) => office.name && office.state && (office.district || office.block || office.division));
  } else {
    if (payload?.["country abbreviation"] !== countryCode || !Array.isArray(payload.places)) {
      fail(503, "Postal-code verification returned an invalid response. Please try again.");
    }
    offices = payload.places
      .filter((place) => place && typeof place["place name"] === "string" && typeof place.state === "string")
      .map((place, index) => ({
        id: `${index}`,
        name: place["place name"].trim(),
        district: place["place name"].trim(),
        state: place.state.trim(),
        countryCode,
      }))
      .filter((office) => office.name && office.state);
  }

  if (!offices.length) {
    fail(422, "No postal locations were found for this code in the selected country.");
  }

  if (postalLookupCache.size >= 500) postalLookupCache.clear();
  postalLookupCache.set(cacheKey, { offices, expiresAt: Date.now() + POSTAL_LOOKUP_CACHE_TTL_MS });
  return offices;
}

function parsePath(req) {
  let pathname;
  try {
    pathname = new URL(req.url || "/", "http://localhost").pathname;
  } catch {
    fail(400, "The request path is invalid.");
  }

  const apiPath = pathname.replace(/^\/api(?=\/|$)/, "") || "/";
  try {
    return apiPath.split("/").map((part) => decodeURIComponent(part)).join("/");
  } catch {
    fail(400, "The request path is invalid.");
  }
}

async function getCollections() {
  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.MONGODB_DATABASE || "gur-company";
  if (!uri) {
    fail(503, "MongoDB is not configured. Set MONGODB_URI in the server environment.");
  }

  if (!globalThis.gurCompanyMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    const connection = client.connect();
    globalThis.gurCompanyMongoClientPromise = connection;
    connection.catch(() => {
      if (globalThis.gurCompanyMongoClientPromise === connection) {
        delete globalThis.gurCompanyMongoClientPromise;
      }
    });
  }

  let client;
  try {
    client = await globalThis.gurCompanyMongoClientPromise;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    fail(503, "The database is temporarily unavailable. Please try again.");
  }

  const db = client.db(databaseName);
  if (!globalThis.gurCompanyMongoIndexesPromise) {
    const indexSetup = Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db.collection("sessions").createIndex({ tokenHash: 1 }, { unique: true }),
      db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("orders").createIndex({ publicId: 1 }, { unique: true }),
      db.collection("orders").createIndex({ userId: 1, placedAt: -1 }),
      db.collection("products").createIndex({ publicId: 1 }, { unique: true }),
      db.collection("products").createIndex({ imageFilename: 1 }, { unique: true, sparse: true }),
    ]);
    globalThis.gurCompanyMongoIndexesPromise = indexSetup;
    indexSetup.catch(() => {
      if (globalThis.gurCompanyMongoIndexesPromise === indexSetup) {
        delete globalThis.gurCompanyMongoIndexesPromise;
      }
    });
  }

  try {
    await globalThis.gurCompanyMongoIndexesPromise;
  } catch (error) {
    console.error("MongoDB index setup failed:", error.message);
    fail(503, "The database is not ready. Check the MongoDB user's permissions.");
  }

  return {
    users: db.collection("users"),
    sessions: db.collection("sessions"),
    orders: db.collection("orders"),
    products: db.collection("products"),
    productVisibility: db.collection("product_visibility"),
  };
}

async function readJson(req) {
  const contentType = String(req.headers["content-type"] || "");
  if (!contentType.toLowerCase().includes("application/json")) {
    fail(400, "Request body must be valid JSON.");
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_JSON_SIZE) {
      fail(413, "Request body is too large.");
    }
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    fail(400, "Request body must be valid JSON.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    fail(400, "Request body must be a JSON object.");
  }
  return body;
}

function readMultipart(req) {
  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > MAX_MULTIPART_SIZE) {
    fail(413, "Uploads must be 3 MB or smaller.");
  }

  return new Promise((resolve, reject) => {
    let parser;
    try {
      parser = Busboy({
        headers: req.headers,
        limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 12, fieldSize: 10000 },
      });
    } catch {
      reject(new ApiError(400, "The multipart form is invalid."));
      return;
    }

    const fields = {};
    const files = {};
    let fileTooLarge = false;
    let tooManyFiles = false;
    let tooManyFields = false;
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else if (fileTooLarge) reject(new ApiError(413, "Uploads must be 3 MB or smaller."));
      else if (tooManyFiles || tooManyFields) reject(new ApiError(422, "The upload contains too many fields or files."));
      else resolve({ fields, files });
    };

    parser.on("field", (name, value, info) => {
      if (info.valueTruncated) tooManyFields = true;
      fields[name] = value;
    });
    parser.on("file", (name, stream, info) => {
      if (!["image", "evidence"].includes(name)) {
        tooManyFiles = true;
        stream.resume();
        return;
      }

      const chunks = [];
      stream.on("data", (chunk) => chunks.push(chunk));
      stream.on("limit", () => { fileTooLarge = true; });
      stream.on("end", () => {
        if (stream.truncated) fileTooLarge = true;
        files[name] = {
          buffer: Buffer.concat(chunks),
          originalName: info.filename,
        };
      });
    });
    parser.on("filesLimit", () => { tooManyFiles = true; });
    parser.on("fieldsLimit", () => { tooManyFields = true; });
    parser.on("error", () => finish(new ApiError(400, "The multipart form could not be read.")));
    parser.on("close", () => finish());
    req.on("error", () => finish(new ApiError(400, "The upload connection was interrupted.")));
    req.pipe(parser);
  });
}

function requiredText(value, label, maxLength) {
  if (typeof value !== "string") {
    fail(422, `${label} is required.`);
  }
  const text = value.trim();
  if (!text || Array.from(text).length > maxLength) {
    fail(422, `${label} is required and must be no longer than ${maxLength} characters.`);
  }
  return text;
}

async function validateImage(file, label, required = false) {
  if (!file) {
    if (required) fail(422, `Choose a ${label} image to upload.`);
    return null;
  }
  if (!file.buffer.length) {
    fail(422, `The ${label} image could not be uploaded. Please choose it again.`);
  }
  if (file.buffer.length > MAX_FILE_SIZE) {
    fail(413, "Uploads must be 3 MB or smaller.");
  }

  const detected = await fileTypeFromBuffer(file.buffer);
  const extension = detected && ALLOWED_IMAGE_TYPES.get(detected.mime);
  if (!extension) {
    fail(422, "Choose a valid JPEG, PNG, or WebP image.");
  }
  return {
    data: file.buffer,
    mimeType: detected.mime,
    filename: `${randomBytes(16).toString("hex")}.${extension}`,
  };
}

function cookieMap(req) {
  return Object.fromEntries(
    String(req.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const separator = part.indexOf("=");
        return separator === -1
          ? [part, ""]
          : [part.slice(0, separator), part.slice(separator + 1)];
      })
  );
}

function tokenDigest(token) {
  return createHash("sha256").update(token).digest("hex");
}

function sessionCookie(req, token, maxAge) {
  const secure = process.env.NODE_ENV === "production"
    || String(req.headers["x-forwarded-proto"] || "").split(",")[0] === "https";
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role || "customer",
    lastLoginAt: toIso(user.lastLoginAt),
  };
}

function toIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

async function createSession(req, res, collections, userId) {
  const oldToken = cookieMap(req)[SESSION_COOKIE];
  if (oldToken) {
    await collections.sessions.deleteOne({ tokenHash: tokenDigest(oldToken) });
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await collections.sessions.insertOne({
    tokenHash: tokenDigest(token),
    userId,
    expiresAt,
    createdAt: new Date(),
  });
  res.setHeader("Set-Cookie", sessionCookie(req, token, SESSION_LIFETIME_MS / 1000));
}

async function destroySession(req, res, collections) {
  const token = cookieMap(req)[SESSION_COOKIE];
  if (token) {
    await collections.sessions.deleteOne({ tokenHash: tokenDigest(token) });
  }
  res.setHeader("Set-Cookie", sessionCookie(req, "", 0));
}

async function requireUser(req, collections) {
  const token = cookieMap(req)[SESSION_COOKIE];
  if (!token) fail(401, "Please sign in to continue.");

  const session = await collections.sessions.findOne({
    tokenHash: tokenDigest(token),
    expiresAt: { $gt: new Date() },
  });
  if (!session) fail(401, "Your session has expired. Please sign in again.");

  const user = await collections.users.findOne({ _id: session.userId });
  if (!user) {
    await collections.sessions.deleteOne({ _id: session._id });
    fail(401, "Your session has expired. Please sign in again.");
  }
  return user;
}

async function requireAdmin(req, collections) {
  const user = await requireUser(req, collections);
  if (user.role !== "admin") fail(403, "Administrator access is required.");
  return user;
}

function orderDto(order) {
  return {
    id: order.publicId,
    status: order.status,
    paymentMethod: order.paymentMethod,
    upiId: order.upiId || "",
    paymentStatus: order.paymentStatus,
    total: Number(order.total) || 0,
    placedAt: toIso(order.placedAt),
    deliveryDate: order.deliveryDate || null,
    issueType: order.issueType || null,
    cancellationReason: order.cancellationReason || null,
    customCancellationReason: order.customCancellationReason || null,
    hasEvidence: Boolean(order.evidencePath || order.evidence?.data),
    evidenceStatus: order.evidenceStatus || null,
    resolution: order.resolution || null,
    refundStatus: order.refundStatus || null,
    refundDueAt: toIso(order.refundDueAt),
    requestSubmittedAt: toIso(order.requestSubmittedAt),
    cancelledAt: toIso(order.cancelledAt),
    deliveredAt: toIso(order.deliveredAt),
    customer: order.customer,
    items: Array.isArray(order.items) ? order.items.map((item) => ({
      id: item.id,
      name: item.name,
      image: item.image || null,
      price: Number(item.price) || 0,
      qty: Number(item.qty) || 1,
    })) : [],
  };
}

async function completeDueRefunds(collections, filter = {}) {
  await collections.orders.updateMany(
    {
      ...filter,
      resolution: "refund",
      refundStatus: "pending",
      refundDueAt: { $lte: new Date() },
    },
    { $set: { refundStatus: "complete" } }
  );
}

function productDto(product) {
  const image = `/api/products/images/${encodeURIComponent(product.imageFilename)}`;
  return {
    id: product.publicId,
    name: product.name,
    category: product.category,
    description: product.description,
    tag: product.tag || "",
    price: Number(product.price) || 0,
    image,
    images: [image],
    isAvailable: Boolean(product.isAvailable),
  };
}

function binaryBuffer(value) {
  if (Buffer.isBuffer(value)) return value;
  if (value?.buffer && Buffer.isBuffer(value.buffer)) {
    return value.buffer.subarray(0, value.position || value.buffer.length);
  }
  return null;
}

async function productImage(res, collections, filename) {
  if (!/^[a-f0-9]{32}\.(?:jpg|png|webp)$/i.test(filename)) {
    fail(404, "Product image not found.");
  }
  const product = await collections.products.findOne(
    { imageFilename: filename },
    { projection: { imageData: 1, imageMime: 1 } }
  );
  const data = binaryBuffer(product?.imageData);
  if (!product || !data) fail(404, "Product image not found.");

  res.statusCode = 200;
  res.setHeader("Content-Type", product.imageMime || "application/octet-stream");
  res.setHeader("Content-Length", String(data.length));
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(data);
}

function makeSlug(value) {
  return value.toLowerCase().normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100) || "product";
}

function dateInIndiaAfterDays(date, days) {
  const future = new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(future);
  const dateParts = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
}

async function routeRequest(req, res) {
  const path = parsePath(req);
  const method = String(req.method || "GET").toUpperCase();
  if (path === "/health" && method === "GET") {
    await getCollections();
    sendJson(res, 200, { status: "ok" });
    return;
  }

  const collections = await getCollections();

  if (["/address/validate-pin", "/address/validate-postal-code"].includes(path) && method === "POST") {
    await requireUser(req, collections);
    const body = await readJson(req);
    const countryCode = path === "/address/validate-pin"
      ? "IN"
      : requiredText(body.countryCode, "Country", 2).toUpperCase();
    if (!getPostalCountry(countryCode)) fail(422, "Select a country with postal-code verification.");
    const postalCode = requiredText(body.postalCode, "Postal code", 16);
    const postalCodeError = getPostalCodeError(postalCode, countryCode);
    if (postalCodeError) fail(422, postalCodeError);
    const offices = await getPostalLocations(countryCode, postalCode);
    sendJson(res, 200, { countryCode, postalCode, offices });
    return;
  }

  const imageMatch = path.match(/^\/products\/images\/([^/]+)$/);
  if (imageMatch && method === "GET") {
    await productImage(res, collections, imageMatch[1]);
    return;
  }

  if (path === "/products" && method === "GET") {
    const [products, hidden] = await Promise.all([
      collections.products.find({ isAvailable: true }).sort({ createdAt: -1 }).toArray(),
      collections.productVisibility.find({ isAvailable: false }).project({ publicId: 1 }).toArray(),
    ]);
    sendJson(res, 200, {
      products: products.map(productDto),
      hiddenProductIds: hidden.map((product) => product.publicId),
    });
    return;
  }

  if (path === "/auth/register" && method === "POST") {
    const body = await readJson(req);
    const name = requiredText(body.name, "Name", 120);
    const email = requiredText(body.email, "Email", 254).toLowerCase();
    const password = body.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(422, "Enter a valid email address.");
    if (typeof password !== "string" || password.length < 8 || password.length > 200) {
      fail(422, "Password must be between 8 and 200 characters.");
    }

    const now = new Date();
    const user = {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "customer",
      createdAt: now,
      lastLoginAt: now,
    };
    try {
      const result = await collections.users.insertOne(user);
      user._id = result.insertedId;
    } catch (error) {
      if (error.code === 11000) fail(409, "An account with this email already exists.");
      throw error;
    }
    await createSession(req, res, collections, user._id);
    sendJson(res, 201, { user: publicUser(user) });
    return;
  }

  const isAdminLogin = path === "/auth/admin-login";
  if ((path === "/auth/login" || isAdminLogin) && method === "POST") {
    const body = await readJson(req);
    const email = requiredText(body.email, "Email", 254).toLowerCase();
    const password = body.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string") {
      fail(401, "Invalid email or password.");
    }

    const user = await collections.users.findOne({ email });
    const storedHash = String(user?.passwordHash || "").replace(/^\$2y\$/, "$2b$");
    if (!user || !await bcrypt.compare(password, storedHash)) {
      fail(401, "Invalid email or password.");
    }
    if (isAdminLogin && user.role !== "admin") {
      fail(401, "Invalid email or password.");
    }

    const lastLoginAt = new Date();
    const passwordHash = String(user.passwordHash).startsWith("$2y$")
      ? await bcrypt.hash(password, 12)
      : user.passwordHash;
    await collections.users.updateOne(
      { _id: user._id },
      { $set: { lastLoginAt, passwordHash } }
    );
    user.lastLoginAt = lastLoginAt;
    user.passwordHash = passwordHash;
    await createSession(req, res, collections, user._id);
    sendJson(res, 200, { user: publicUser(user) });
    return;
  }

  if (path === "/auth/me" && method === "GET") {
    const user = await requireUser(req, collections);
    sendJson(res, 200, { user: publicUser(user) });
    return;
  }

  if (path === "/auth/logout" && method === "POST") {
    await destroySession(req, res, collections);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (path === "/orders" && method === "GET") {
    const user = await requireUser(req, collections);
    await completeDueRefunds(collections, { userId: user._id });
    const orders = await collections.orders.find({ userId: user._id }).sort({ placedAt: -1 }).toArray();
    sendJson(res, 200, { orders: orders.map(orderDto) });
    return;
  }

  if (path === "/orders" && method === "POST") {
    const user = await requireUser(req, collections);
    const body = await readJson(req);
    const customer = body.customer;
    const items = body.items;
    if (!customer || typeof customer !== "object" || Array.isArray(customer)
      || !Array.isArray(items) || items.length < 1 || items.length > 50) {
      fail(422, "Order details are incomplete. Add at least one item and provide delivery information.");
    }

    const customerName = requiredText(customer.name, "Customer name", 120);
    const phone = requiredText(customer.phone, "Phone number", 24);
    const phoneDigits = phone.replace(/\D/g, "");
    const phoneCountry = getPostalCountry(customer.phoneCountryCode);
    if (!phoneCountry || !phone.startsWith(phoneCountry.callingCode)
      || phoneDigits.length < 7 || phoneDigits.length > 15) {
      fail(422, "Enter a valid international phone number.");
    }
    const deliveryAddress = {
      ...customer.address,
      countryCode: typeof customer.address.countryCode === "string"
        ? customer.address.countryCode.trim().toUpperCase()
        : "",
    };
    const addressError = getDeliveryAddressError(deliveryAddress);
    if (addressError) fail(422, addressError);
    const deliveryOffices = await getPostalLocations(
      deliveryAddress.countryCode,
      deliveryAddress.postalCode.trim()
    );
    if (!findMatchingPostalLocation(deliveryAddress, deliveryOffices)) {
      fail(422, "The selected locality, city, and region do not match the postal code and country.");
    }
    const address = formatDeliveryAddress(deliveryAddress);
    const paymentMethod = body.paymentMethod;
    if (!["cod", "upi"].includes(paymentMethod)) fail(422, "Choose a valid payment method.");

    let upiId = "";
    let paymentStatus = "Due on delivery";
    if (paymentMethod === "upi") {
      upiId = requiredText(body.upiId, "UPI ID", 255).toLowerCase();
      const expectedUpiId = (process.env.DEMO_UPI_ID || "thegurcompany@upi").toLowerCase();
      if (upiId !== expectedUpiId) {
        fail(422, "We could not verify this UPI ID. Please check it and try again.");
      }
      paymentStatus = "Successful (demo)";
    }

    const normalizedItems = [];
    let total = 0;
    for (const item of items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        fail(422, "One of the order items is invalid.");
      }
      const id = requiredText(item.id, "Product ID", 120);
      const name = requiredText(item.name, "Product name", 180);
      const quantity = Number(item.qty);
      const price = Number(item.price);
      const image = item.image ?? "";
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100
        || !Number.isFinite(price) || price < 0) {
        fail(422, "One of the order items has an invalid quantity or price.");
      }
      if (typeof image !== "string" || image.length > 2048) {
        fail(422, "One of the order item images is invalid.");
      }

      const unitPrice = Math.round(price * 100) / 100;
      total += unitPrice * quantity;
      normalizedItems.push({ id, name, image: image || null, price: unitPrice, qty: quantity });
    }
    if (total <= 0 || total > 10000000) fail(422, "The order total is invalid.");

    const now = new Date();
    const order = {
      publicId: `GUR-${randomBytes(6).toString("hex").toUpperCase()}`,
      userId: user._id,
      paymentMethod,
      upiId,
      paymentStatus,
      status: "Confirmed",
      total: Math.round(total * 100) / 100,
      customer: { name: customerName, phone, address },
      placedAt: now,
      deliveryDate: dateInIndiaAfterDays(now, 4),
      items: normalizedItems,
      issueType: null,
      cancellationReason: null,
      customCancellationReason: null,
      evidenceStatus: null,
      resolution: null,
      refundStatus: null,
      refundDueAt: null,
      requestSubmittedAt: null,
      cancelledAt: null,
      deliveredAt: null,
    };
    await collections.orders.insertOne(order);
    sendJson(res, 201, { order: orderDto(order) });
    return;
  }

  const cancellationMatch = path.match(/^\/orders\/([A-Za-z0-9-]+)\/cancellation$/);
  if (cancellationMatch && method === "POST") {
    const user = await requireUser(req, collections);
    const { fields, files } = await readMultipart(req);
    const issueType = fields.issueType;
    const reason = fields.reason;
    const resolution = fields.resolution;
    const validIssues = ["defective", "wrong_item", "missing_item", "other"];
    const validReasons = [
      "ordered_by_mistake",
      "delivery_taking_too_long",
      "found_better_price",
      "no_longer_needed",
      "payment_issue",
      "other",
    ];
    const validResolutions = ["refund", "replacement", "exchange"];
    if (!validIssues.includes(issueType) || !validReasons.includes(reason)
      || !validResolutions.includes(resolution)) {
      fail(422, "Choose a valid issue, cancellation reason, and resolution.");
    }
    const customReason = reason === "other"
      ? requiredText(fields.customReason, "Your cancellation reason", 500)
      : null;
    const evidence = await validateImage(files.evidence, "evidence");
    if (issueType !== "other" && !evidence) {
      fail(422, "Upload an evidence image for this product issue.");
    }

    const existing = await collections.orders.findOne({
      userId: user._id,
      publicId: cancellationMatch[1],
    });
    if (!existing) fail(404, "We could not find this order.");
    if (existing.resolution || ["Cancelled", "Replacement requested", "Exchange requested"].includes(existing.status)) {
      fail(409, "A cancellation or resolution request already exists for this order.");
    }

    const currentStatus = String(existing.status || "").toLowerCase();
    const allowedStatuses = issueType === "other"
      ? ["confirmed", "processing"]
      : ["confirmed", "processing", "shipped", "delivered"];
    if (!allowedStatuses.includes(currentStatus)) {
      fail(409, "This order can no longer be cancelled with the selected reason.");
    }

    const now = new Date();
    const update = {
      issueType,
      cancellationReason: reason,
      customCancellationReason: customReason,
      evidencePath: evidence?.filename || null,
      evidenceStatus: evidence ? "pending_review" : null,
      evidence: evidence ? { filename: evidence.filename, mimeType: evidence.mimeType, data: evidence.data } : null,
      resolution,
      status: resolution === "refund" ? "Cancelled" : `${resolution[0].toUpperCase()}${resolution.slice(1)} requested`,
      refundStatus: resolution === "refund" ? "pending" : null,
      refundDueAt: resolution === "refund" ? new Date(now.getTime() + 24 * 60 * 60 * 1000) : null,
      requestSubmittedAt: now,
      cancelledAt: resolution === "refund" ? now : null,
    };
    const result = await collections.orders.updateOne(
      { _id: existing._id, resolution: null, status: existing.status },
      { $set: update }
    );
    if (result.modifiedCount !== 1) {
      fail(409, "The order status changed. Refresh your orders and try again.");
    }
    const updated = await collections.orders.findOne({ _id: existing._id });
    sendJson(res, 200, { order: orderDto(updated) });
    return;
  }

  const orderMatch = path.match(/^\/orders\/([A-Za-z0-9-]+)$/);
  if (orderMatch && method === "GET") {
    const user = await requireUser(req, collections);
    const filter = { userId: user._id, publicId: orderMatch[1] };
    await completeDueRefunds(collections, filter);
    const order = await collections.orders.findOne(filter);
    if (!order) fail(404, "We could not find this order.");
    sendJson(res, 200, { order: orderDto(order) });
    return;
  }

  if (path === "/admin/products" && method === "GET") {
    await requireAdmin(req, collections);
    const [products, hidden] = await Promise.all([
      collections.products.find({}).sort({ createdAt: -1 }).toArray(),
      collections.productVisibility.find({ isAvailable: false }).project({ publicId: 1 }).toArray(),
    ]);
    sendJson(res, 200, {
      products: products.map(productDto),
      hiddenProductIds: hidden.map((product) => product.publicId),
    });
    return;
  }

  if (path === "/admin/products" && method === "POST") {
    await requireAdmin(req, collections);
    const { fields, files } = await readMultipart(req);
    const name = requiredText(fields.name, "Product name", 180);
    const category = requiredText(fields.category, "Category", 100);
    const description = requiredText(fields.description, "Description", 1000);
    const tag = typeof fields.tag === "string" ? fields.tag.trim() : "";
    if (Array.from(tag).length > 80) fail(422, "Product label must be no longer than 80 characters.");
    const price = Number(fields.price);
    if (!Number.isFinite(price) || price <= 0 || price > 10000000) {
      fail(422, "Enter a valid product price greater than zero.");
    }
    const image = await validateImage(files.image, "product", true);
    const product = {
      publicId: `${makeSlug(name)}-${randomBytes(4).toString("hex")}`,
      name,
      category,
      description,
      tag,
      price: Math.round(price * 100) / 100,
      imageFilename: image.filename,
      imageMime: image.mimeType,
      imageData: image.data,
      isAvailable: true,
      createdAt: new Date(),
    };
    await collections.products.insertOne(product);
    sendJson(res, 201, { product: productDto(product) });
    return;
  }

  const availabilityMatch = path.match(/^\/admin\/products\/([A-Za-z0-9-]+)\/availability$/);
  if (availabilityMatch && method === "POST") {
    await requireAdmin(req, collections);
    const body = await readJson(req);
    if (typeof body.isAvailable !== "boolean") {
      fail(422, "Choose whether the product is available.");
    }
    const publicId = availabilityMatch[1];
    const result = await collections.products.updateOne(
      { publicId },
      { $set: { isAvailable: body.isAvailable } }
    );
    if (result.matchedCount === 0) {
      await collections.productVisibility.updateOne(
        { publicId },
        { $set: { isAvailable: body.isAvailable } },
        { upsert: true }
      );
    }
    sendJson(res, 200, { ok: true });
    return;
  }

  if (path === "/admin/orders" && method === "GET") {
    await requireAdmin(req, collections);
    await completeDueRefunds(collections);
    const orders = await collections.orders.find({}).sort({ placedAt: -1 }).toArray();
    sendJson(res, 200, { orders: orders.map(orderDto) });
    return;
  }

  const adminCancelMatch = path.match(/^\/admin\/orders\/([A-Za-z0-9-]+)\/cancel$/);
  if (adminCancelMatch && method === "POST") {
    await requireAdmin(req, collections);
    const order = await collections.orders.findOne({ publicId: adminCancelMatch[1] });
    if (!order) fail(404, "Order not found.");
    if (order.status !== "Confirmed" || order.resolution) {
      fail(409, "Only confirmed orders without an existing cancellation request can be cancelled.");
    }

    const cancelledAt = new Date();
    const refundDueAt = order.paymentMethod === "upi" && order.paymentStatus === "Successful (demo)"
      ? new Date(cancelledAt.getTime() + 24 * 60 * 60 * 1000)
      : null;
    const update = {
      status: "Cancelled",
      cancellationReason: "other",
      customCancellationReason: "Cancelled by store admin.",
      cancelledAt,
      resolution: refundDueAt ? "refund" : null,
      refundStatus: refundDueAt ? "pending" : null,
      refundDueAt,
    };
    const result = await collections.orders.updateOne(
      { _id: order._id, status: "Confirmed", resolution: null },
      { $set: update }
    );
    if (result.modifiedCount !== 1) {
      fail(409, "The order status changed. Refresh the dashboard and try again.");
    }
    const cancelledOrder = await collections.orders.findOne({ _id: order._id });
    sendJson(res, 200, { order: orderDto(cancelledOrder) });
    return;
  }

  const deliveryMatch = path.match(/^\/admin\/orders\/([A-Za-z0-9-]+)\/delivery$/);
  if (deliveryMatch && method === "POST") {
    await requireAdmin(req, collections);
    const filter = { publicId: deliveryMatch[1] };
    const order = await collections.orders.findOne(filter);
    if (!order) fail(404, "Order not found.");
    if (order.status === "Delivered" && order.deliveredAt) {
      sendJson(res, 200, { ok: true, deliveredAt: toIso(order.deliveredAt) });
      return;
    }
    if (order.status !== "Confirmed" || order.resolution) {
      fail(409, "Only confirmed orders can be marked as delivered.");
    }
    const deliveredAt = new Date();
    const result = await collections.orders.updateOne(
      { _id: order._id, status: "Confirmed", resolution: null },
      { $set: { status: "Delivered", deliveredAt } }
    );
    if (result.modifiedCount !== 1) {
      fail(409, "The order status changed. Refresh the dashboard and try again.");
    }
    sendJson(res, 200, { ok: true, deliveredAt: deliveredAt.toISOString() });
    return;
  }

  if (path === "/admin/password" && method === "POST") {
    const user = await requireAdmin(req, collections);
    const body = await readJson(req);
    const currentPassword = body.currentPassword;
    const newPassword = body.newPassword;
    if (typeof currentPassword !== "string" || typeof newPassword !== "string"
      || currentPassword.length > 200 || newPassword.length < 8 || newPassword.length > 200) {
      fail(422, "Enter your current password and a new password of 8 to 200 characters.");
    }
    const currentHash = String(user.passwordHash || "").replace(/^\$2y\$/, "$2b$");
    if (!await bcrypt.compare(currentPassword, currentHash)) {
      fail(422, "Your current password is incorrect.");
    }
    if (await bcrypt.compare(newPassword, currentHash)) {
      fail(422, "Choose a new password that is different from your current password.");
    }
    await collections.users.updateOne(
      { _id: user._id },
      { $set: { passwordHash: await bcrypt.hash(newPassword, 12) } }
    );
    sendJson(res, 200, { ok: true });
    return;
  }

  fail(404, "The requested API endpoint was not found.");
}

export default async function handler(req, res) {
  try {
    await routeRequest(req, res);
  } catch (error) {
    if (res.writableEnded) return;
    if (error instanceof ApiError) {
      sendJson(res, error.status, { error: error.message });
      return;
    }
    console.error("MongoDB API request failed:", error.message);
    sendJson(res, 500, { error: "The request could not be completed. Please try again." });
  }
}

export const config = { api: { bodyParser: false } };
