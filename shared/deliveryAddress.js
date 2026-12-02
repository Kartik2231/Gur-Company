const ADDRESS_FIELDS = [
  ["houseStreet", "house/building and street", 5, 200],
  ["locality", "locality or area", 2, 120, /[\p{L}]/u],
  ["city", "city or town", 2, 80, /[\p{L}]/u],
  ["state", "state", 2, 80, /[\p{L}]/u],
];

function cleanAddressPart(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function normalizeLocation(value) {
  return cleanAddressPart(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function getPostalCodeError(postalCode) {
  return /^[1-9]\d{5}$/.test(cleanAddressPart(postalCode))
    ? ""
    : "Enter a valid 6-digit Indian PIN code.";
}

export function getDeliveryAddressError(address) {
  if (!address || typeof address !== "object" || Array.isArray(address)) {
    return "Enter your complete delivery address.";
  }

  for (const [field, label, minLength, maxLength, lettersPattern] of ADDRESS_FIELDS) {
    const value = cleanAddressPart(address[field]);
    if (value.length < minLength || value.length > maxLength
      || (lettersPattern ? !lettersPattern.test(value) : !/[\p{L}\p{N}]/u.test(value))) {
      return `Enter a valid ${label}.`;
    }
  }

  return getPostalCodeError(address.postalCode);
}

export function formatDeliveryAddress(address) {
  return [
    address.houseStreet,
    address.locality,
    address.city,
    address.state,
    address.postalCode,
  ].map(cleanAddressPart).join(", ");
}

export function findMatchingDeliveryOffice(address, offices) {
  if (!Array.isArray(offices)) return null;

  const locality = normalizeLocation(address?.locality);
  const city = normalizeLocation(address?.city);
  const state = normalizeLocation(address?.state);
  if (!locality || !city || !state) return null;

  return offices.find((office) => office.deliveryStatus === "Delivery"
    && normalizeLocation(office.name) === locality
    && [office.district, office.block, office.division].some((value) => normalizeLocation(value) === city)
    && normalizeLocation(office.state) === state) || null;
}
