// lib/products/validation.js — product rules shared by the wizard and the API,
// so a problem is reported on the step that owns the field. Browser-safe.
import { slugify } from '../utils/slugify';

/** Which wizard step shows each field. */
export const FIELD_STEP = {
  name: 1,
  sku: 1,
  price: 1,
  salePrice: 1,
  categoryId: 2,
  brandId: 2,
  sizes: 3,
};

export const NO_SIZE = 'No Size';

/** The most the shop accepts for each field. */
export const LIMITS = {
  name: 200,
  sku: 64,
  price: 10000000,
  sizes: 50,
  sizeName: 40,
  quantity: 1000000,
};

export const isBaseSize = (size) => !size || size === NO_SIZE;

export const variantSkuFor = (sku, size) => (isBaseSize(size) ? sku : `${sku}-${slugify(size).toUpperCase()}`);

const isBlank = (value) => value === null || value === undefined || String(value).trim() === '';
const isPositive = (value) => Number.isFinite(Number(value)) && Number(value) > 0;

function sizesError(sizes, status) {
  if (!sizes.length) {
    return status === 'Draft' ? null : 'Add at least one size, or switch to "Single quantity".';
  }
  if (sizes.length > LIMITS.sizes) return `Use at most ${LIMITS.sizes} sizes.`;

  const seen = new Set();
  let baseCount = 0;
  for (const entry of sizes) {
    const name = typeof entry === 'string' ? entry : entry?.size;
    const quantity = typeof entry === 'string' ? 0 : Number(entry?.quantity);
    if (!Number.isInteger(quantity) || quantity < 0) return 'Quantities must be whole numbers, 0 or more.';
    if (quantity > LIMITS.quantity) return `A quantity cannot be more than ${LIMITS.quantity.toLocaleString('en-US')}.`;
    if (isBaseSize(name)) {
      if (++baseCount > 1) return 'Only one "No Size" quantity is allowed.';
      continue;
    }
    if (String(name).trim().length > LIMITS.sizeName) return `A size name cannot be longer than ${LIMITS.sizeName} characters.`;
    const key = slugify(name);
    if (!key) return `"${name}" needs at least one letter or number (a-z, 0-9).`;
    if (seen.has(key)) return `"${name}" is listed twice.`;
    seen.add(key);
  }
  return null;
}

/**
 * @param {object} values The API payload: name, sku, price, salePrice, categoryId, brandId, status, sizes.
 * @returns {Record<string, string>} field -> message; empty when valid.
 */
export function validateProduct({ name, sku, price, salePrice, categoryId, brandId, status, sizes }) {
  const errors = {};

  if (isBlank(name)) errors.name = 'Product name is required.';
  else if (String(name).trim().length > LIMITS.name) errors.name = `Name cannot be longer than ${LIMITS.name} characters.`;
  else if (!slugify(name)) errors.name = 'Name needs at least one letter or number (a-z, 0-9).';

  if (isBlank(sku)) errors.sku = 'SKU is required.';
  else if (String(sku).trim().length > LIMITS.sku) errors.sku = `SKU cannot be longer than ${LIMITS.sku} characters.`;

  const moneyError = (value, label) => {
    if (!isPositive(value)) return `${label} must be greater than 0.`;
    if (Number(value) > LIMITS.price) return `${label} cannot be more than ${LIMITS.price.toLocaleString('en-US')}.`;
    if (Math.round(Number(value) * 100) / 100 !== Number(value)) return `${label} can have at most 2 decimal places.`;
    return null;
  };

  const priceProblem = isBlank(price) ? 'Price is required.' : moneyError(price, 'Price');
  if (priceProblem) errors.price = priceProblem;

  if (!isBlank(salePrice)) {
    const problem = moneyError(salePrice, 'Sale price');
    if (problem) errors.salePrice = problem;
    else if (!errors.price && Number(salePrice) >= Number(price)) errors.salePrice = 'Sale price must be lower than the price.';
  }

  if (isBlank(categoryId)) errors.categoryId = 'Select a category and type.';
  if (isBlank(brandId)) errors.brandId = 'Select a brand.';

  if (Array.isArray(sizes)) {
    const error = sizesError(sizes, status);
    if (error) errors.sizes = error;
  }

  return errors;
}

export const firstErrorStep = (errors) => Math.min(...Object.keys(errors).map((field) => FIELD_STEP[field] || 1));
