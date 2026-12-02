import { getPostalCountry } from "./postalCountries.js";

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

export function getPostalCodeError(postalCode, countryCode) {
  const normalizedCountryCode = cleanAddressPart(countryCode).toUpperCase();
  const country = getPostalCountry(normalizedCountryCode);
  if (!country) return "Select a country with postal-code verification.";

  const value = cleanAddressPart(postalCode);
  if (normalizedCountryCode === "IN") {
    return /^[1-9]\d{5}$/.test(value) ? "" : "Enter a valid PIN code for India.";
  }

  return /^[A-Z0-9][A-Z0-9 -]{0,15}$/i.test(value)
    ? ""
    : "Enter a valid postal code for the selected country.";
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

  const countryCode = cleanAddressPart(address.countryCode).toUpperCase();
  const country = getPostalCountry(countryCode);
  if (!country || address.country !== country.name) {
    return "Select a valid delivery country.";
  }

  return getPostalCodeError(address.postalCode, countryCode);
}

export function formatDeliveryAddress(address) {
  return [
    address.houseStreet,
    address.locality,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ].map(cleanAddressPart).join(", ");
}

export function findMatchingPostalLocation(address, locations) {
  if (!Array.isArray(locations)) return null;

  const locality = normalizeLocation(address?.locality);
  const city = normalizeLocation(address?.city);
  const state = normalizeLocation(address?.state);
  const countryCode = cleanAddressPart(address?.countryCode).toUpperCase();
  if (!locality || !city || !state) return null;

  return locations.find((location) => location.countryCode === countryCode
    && (!location.deliveryStatus || location.deliveryStatus === "Delivery")
    && normalizeLocation(location.name) === locality
    && [location.district, location.block, location.division].some((value) => normalizeLocation(value) === city)
    && normalizeLocation(location.state) === state) || null;
}
