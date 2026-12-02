import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { MongoClient } from "mongodb";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imageDirectory = path.join(root, "backend", "storage", "product-images");
const evidenceDirectory = path.join(root, "backend", "storage", "order-evidence");
const imageMimeTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function requiredEnvironment(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Set ${name} in the environment before running this migration.`);
  }
  return value;
}

function environmentFlag(name) {
  const value = process.env[name];
  if (value === undefined || value === "") return false;
  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;
  throw new Error(`${name} must be set to either true or false.`);
}

function isLoopbackHost(host) {
  return host === "127.0.0.1" || host === "::1";
}

async function connectToMysql(config) {
  const sslCaPath = process.env.MYSQL_SSL_CA;
  const serverPublicKeyPath = process.env.MYSQL_SERVER_PUBLIC_KEY;
  const allowPublicKeyRetrieval = environmentFlag("MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL");

  if (sslCaPath && serverPublicKeyPath) {
    throw new Error("Set MYSQL_SSL_CA or MYSQL_SERVER_PUBLIC_KEY, not both.");
  }
  if (allowPublicKeyRetrieval && !isLoopbackHost(config.host)) {
    throw new Error(
      "MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL is only permitted for 127.0.0.1 or ::1. "
      + "Use TLS with MYSQL_SSL_CA or a trusted MYSQL_SERVER_PUBLIC_KEY for remote MySQL."
    );
  }
  if (allowPublicKeyRetrieval && (sslCaPath || serverPublicKeyPath)) {
    throw new Error(
      "Do not enable MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL when using TLS or a pinned server public key."
    );
  }

  const options = {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    dateStrings: true,
    timezone: "Z",
  };

  try {
    if (sslCaPath) {
      options.ssl = {
        ca: await readFile(path.resolve(sslCaPath)),
        rejectUnauthorized: true,
      };
    } else if (serverPublicKeyPath) {
      options.serverPublicKey = await readFile(path.resolve(serverPublicKeyPath));
    } else if (allowPublicKeyRetrieval) {
      options.allowPublicKeyRetrieval = true;
    }
  } catch (error) {
    const code = error.code ? ` (${error.code})` : "";
    throw new Error(
      `Could not read the configured MySQL TLS CA or RSA public-key file${code}. `
      + "Check the path and file permissions."
    );
  }

  try {
    return await mysql.createConnection(options);
  } catch (error) {
    if (error.code === "PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED"
      || String(error.message).includes("needs the server's RSA public key")) {
      throw new Error(
        `MySQL authentication with ${config.host} requires the server's RSA public key. `
        + "Prefer TLS by setting MYSQL_SSL_CA to the trusted CA certificate, or pin the "
        + "trusted PEM key with MYSQL_SERVER_PUBLIC_KEY. For a local-only MySQL server "
        + "on 127.0.0.1 or ::1 without TLS, explicitly set "
        + "MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL=true."
      );
    }

    const code = error.code ? ` (${error.code})` : "";
    throw new Error(
      `Could not connect to MySQL at ${config.host}:${config.port}${code}. `
      + "Check the local MySQL service, database name, user, and connection settings."
    );
  }
}

function mysqlDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const date = new Date(`${String(value).replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Could not parse a MySQL date value: ${String(value)}`);
  }
  return date;
}

function evidenceForOrder(row) {
  const relativePath = String(row.evidence_path || "");
  if (!/^user-\d+\/[a-f0-9]{32}\.(?:jpg|png|webp)$/i.test(relativePath)) {
    return null;
  }
  return {
    filename: path.basename(relativePath),
    mimeType: imageMimeTypes[path.extname(relativePath).slice(1).toLowerCase()],
    path: relativePath,
  };
}

async function main() {
  const mongoUri = requiredEnvironment("MONGODB_URI");
  const mongoDatabase = process.env.MONGODB_DATABASE || "gur-company";
  const mysqlConfig = {
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    database: requiredEnvironment("MYSQL_DATABASE"),
    user: requiredEnvironment("MYSQL_USER"),
    password: process.env.MYSQL_PASSWORD || "",
  };
  if (!Number.isInteger(mysqlConfig.port) || mysqlConfig.port < 1 || mysqlConfig.port > 65535) {
    throw new Error("MYSQL_PORT must be a valid TCP port number.");
  }

  const mongoClient = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 8000 });
  let mysqlConnection;

  try {
    mysqlConnection = await connectToMysql(mysqlConfig);
    await mysqlConnection.query("SELECT 1");
    await mongoClient.connect();
    await mongoClient.db(mongoDatabase).command({ ping: 1 });

    const db = mongoClient.db(mongoDatabase);
    const users = db.collection("users");
    const orders = db.collection("orders");
    const products = db.collection("products");
    const visibility = db.collection("product_visibility");

    await Promise.all([
      users.createIndex({ email: 1 }, { unique: true }),
      orders.createIndex({ publicId: 1 }, { unique: true }),
      orders.createIndex({ userId: 1, placedAt: -1 }),
      products.createIndex({ publicId: 1 }, { unique: true }),
      products.createIndex({ imageFilename: 1 }, { unique: true, sparse: true }),
    ]);

    const [mysqlUsers] = await mysqlConnection.query("SELECT * FROM users ORDER BY id");
    const userIds = new Map();
    for (const row of mysqlUsers) {
      const email = String(row.email).trim().toLowerCase();
      await users.updateOne(
        { email },
        {
          $setOnInsert: {
            name: row.name,
            email,
            passwordHash: row.password_hash,
            role: row.role || "customer",
            createdAt: mysqlDate(row.created_at),
            lastLoginAt: mysqlDate(row.last_login_at),
            legacyMysqlId: Number(row.id),
          },
        },
        { upsert: true }
      );
      const migratedUser = await users.findOne({ email }, { projection: { _id: 1 } });
      if (!migratedUser) throw new Error(`MongoDB user migration failed for a record with legacy id ${row.id}.`);
      userIds.set(Number(row.id), migratedUser._id);
    }

    const [mysqlOrders] = await mysqlConnection.query("SELECT * FROM orders ORDER BY placed_at");
    const [mysqlItems] = await mysqlConnection.query("SELECT * FROM order_items ORDER BY id");
    const itemsByOrder = new Map();
    for (const item of mysqlItems) {
      const orderItems = itemsByOrder.get(Number(item.order_id)) || [];
      orderItems.push({
        id: item.product_id,
        name: item.product_name,
        image: item.image_url || null,
        price: Number(item.unit_price),
        qty: Number(item.quantity),
      });
      itemsByOrder.set(Number(item.order_id), orderItems);
    }

    for (const row of mysqlOrders) {
      const userId = userIds.get(Number(row.user_id));
      if (!userId) throw new Error(`No migrated MongoDB user found for order ${row.public_id}.`);

      const order = {
        publicId: row.public_id,
        userId,
        paymentMethod: row.payment_method,
        upiId: row.upi_id || "",
        paymentStatus: row.payment_status,
        status: row.status,
        total: Number(row.total),
        customer: {
          name: row.customer_name,
          phone: row.customer_phone,
          address: row.delivery_address,
        },
        placedAt: mysqlDate(row.placed_at),
        deliveryDate: row.delivery_date ? String(row.delivery_date).slice(0, 10) : null,
        items: itemsByOrder.get(Number(row.id)) || [],
        issueType: row.issue_type || null,
        cancellationReason: row.cancellation_reason || null,
        customCancellationReason: row.custom_cancellation_reason || null,
        evidencePath: row.evidence_path || null,
        evidenceStatus: row.evidence_status || null,
        resolution: row.resolution || null,
        refundStatus: row.refund_status || null,
        refundDueAt: mysqlDate(row.refund_due_at),
        requestSubmittedAt: mysqlDate(row.request_submitted_at),
        cancelledAt: mysqlDate(row.cancelled_at),
        deliveredAt: mysqlDate(row.delivered_at),
      };

      const evidence = evidenceForOrder(row);
      if (evidence) {
        try {
          order.evidence = {
            filename: evidence.filename,
            mimeType: evidence.mimeType,
            data: await readFile(path.join(evidenceDirectory, evidence.path)),
          };
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
          console.warn(`Evidence image for order ${row.public_id} is missing; preserving its existing evidence status only.`);
        }
      }

      await orders.updateOne(
        { publicId: row.public_id },
        { $setOnInsert: order },
        { upsert: true }
      );
    }

    const [mysqlProducts] = await mysqlConnection.query("SELECT * FROM products ORDER BY created_at");
    for (const row of mysqlProducts) {
      const filename = String(row.image_filename || "");
      if (!/^[a-f0-9]{32}\.(?:jpg|png|webp)$/i.test(filename)) {
        throw new Error(`Product ${row.public_id} has an invalid image filename.`);
      }
      const imageData = await readFile(path.join(imageDirectory, filename));
      const extension = path.extname(filename).slice(1).toLowerCase();
      const product = {
        publicId: row.public_id,
        name: row.name,
        category: row.category,
        description: row.description,
        tag: row.tag || "",
        price: Number(row.price),
        imageFilename: filename,
        imageMime: imageMimeTypes[extension],
        imageData,
        isAvailable: Boolean(Number(row.is_available)),
        createdAt: mysqlDate(row.created_at),
      };
      await products.updateOne(
        { publicId: row.public_id },
        { $setOnInsert: product },
        { upsert: true }
      );
    }

    const [mysqlVisibility] = await mysqlConnection.query("SELECT * FROM product_visibility");
    for (const row of mysqlVisibility) {
      await visibility.updateOne(
        { publicId: row.product_id },
        { $setOnInsert: { isAvailable: Boolean(Number(row.is_available)) } },
        { upsert: true }
      );
    }

    console.log(
      `Migration complete. Read ${mysqlUsers.length} users, ${mysqlOrders.length} orders, `
      + `${mysqlProducts.length} dashboard products, and ${mysqlVisibility.length} visibility settings.`
    );
    console.log("Existing MongoDB records were not overwritten.");
  } finally {
    if (mysqlConnection) {
      await mysqlConnection.end().catch((error) => {
        console.warn("Could not close the MySQL connection cleanly:", error.code || "connection cleanup error");
      });
    }
    await mongoClient.close().catch((error) => {
      console.warn("Could not close the MongoDB connection cleanly:", error.name || "connection cleanup error");
    });
  }
}

main().catch((error) => {
  console.error("MySQL to MongoDB migration failed:", error.message);
  process.exitCode = 1;
});
