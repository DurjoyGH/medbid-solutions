// lib/products/clean.js — turns what the browser sent into safe product fields.
// Nothing is trusted: every value is checked for its type and size, and only
// the fields listed here are ever read. Fields that were not sent are left out,
// so the same function serves "create" and "edit".
import mongoose from 'mongoose';
import { HttpError } from '@/lib/api/adminRoute';
import { isOwnImage } from '@/lib/media/ownImage';
import { LIMITS } from './validation';

export const STATUSES = ['Draft', 'Active', 'Coming Soon', 'Sold Out', 'Archived'];
const MAX_IMAGES = 10; // the same number the photo step allows
const MAX_LINES = 100;
const MAX_LINE = 2000;

const fail = (field, message) => {
  throw new HttpError(400, message, { [field]: message });
};
const isText = (value) => typeof value === 'string';

/** A list of text lines; blank ones are dropped. */
function lines(value, field, label) {
  if (!Array.isArray(value) || value.length > MAX_LINES * 5) fail(field, `${label} must be a list of text lines.`);
  const out = value.map((line) => (isText(line) ? line.trim() : fail(field, `${label} must be text.`))).filter(Boolean);
  if (out.length > MAX_LINES) fail(field, `${label} can have at most ${MAX_LINES} lines.`);
  if (out.some((line) => line.length > MAX_LINE)) fail(field, `A line in ${label} is longer than ${MAX_LINE} characters.`);
  return out;
}

function text(value, field, label, max) {
  if (!isText(value)) fail(field, `${label} must be text.`);
  const out = value.trim();
  if (out.length > max) fail(field, `${label} cannot be longer than ${max} characters.`);
  return out;
}

const cellText = (value, field) => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return text(value ?? '', field, 'A size table cell', 200);
};

function sizeGuide(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('sizeGuide', 'The size table is not valid.');
  const { headers, rows, tips } = value;
  if (!Array.isArray(headers) || headers.length > 10 || !Array.isArray(rows) || rows.length > 50) fail('sizeGuide', 'The size table is too large.');
  return {
    headers: headers.map((h) => cellText(h, 'sizeGuide')),
    rows: rows.map((row) => {
      if (!Array.isArray(row) || row.length > 10) fail('sizeGuide', 'The size table is not valid.');
      return row.map((cell) => cellText(cell, 'sizeGuide'));
    }),
    tips: text(tips ?? '', 'sizeGuide', 'The size table tips', 1000),
  };
}

/** Only pictures from our own image library; links the product already has are kept. */
function images(value, known) {
  if (!Array.isArray(value) || value.length > MAX_IMAGES) fail('images', `Use at most ${MAX_IMAGES} photos.`);
  const urls = value.map((url) => (isText(url) && url.length <= 500 ? url : fail('images', 'A photo link is not valid.')));
  if (new Set(urls).size !== urls.length) fail('images', 'The same photo is listed twice.');
  if (urls.some((url) => !known.has(url) && !isOwnImage(url))) fail('images', 'Photos must be uploaded here, not linked from another site.');
  return urls;
}

/** Sizes as { size, quantity, loaded }: `loaded` is the stock the form was opened with. */
function sizes(value) {
  if (!Array.isArray(value) || value.length > LIMITS.sizes) fail('sizes', `Use at most ${LIMITS.sizes} sizes.`);
  return value.map((entry) => {
    if (isText(entry)) return { size: entry.trim(), quantity: 0, loaded: undefined };
    if (!entry || typeof entry !== 'object') fail('sizes', 'A size is not valid.');
    const size = entry.size == null ? null : isText(entry.size) ? entry.size.trim() : fail('sizes', 'A size name must be text.');
    const quantity = Number(entry.quantity ?? 0);
    const loaded = entry.loaded == null ? undefined : Number(entry.loaded);
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > LIMITS.quantity) fail('sizes', 'Quantities must be whole numbers, 0 or more.');
    if (loaded !== undefined && (!Number.isInteger(loaded) || loaded < 0 || loaded > LIMITS.quantity)) fail('sizes', 'A quantity is not valid.');
    return { size, quantity, loaded };
  });
}

const objectId = (value, field, label) => (isText(value) && mongoose.isValidObjectId(value) ? value : fail(field, `Select a ${label}.`));

/**
 * @param {object} body What the browser sent.
 * @param {{ known?: Set<string> }} [options] known: photo links the product already has.
 * @returns {object} Only the fields that were sent, cleaned. Throws a 400 for anything odd.
 */
export function cleanProductBody(body, { known = new Set() } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Send the product as an object.');
  const has = (key) => body[key] !== undefined;
  const out = {};

  if (has('name')) out.name = text(body.name, 'name', 'The name', LIMITS.name);
  if (has('sku')) out.sku = text(body.sku, 'sku', 'The SKU', LIMITS.sku);
  if (has('categoryId')) out.categoryId = body.categoryId === '' || body.categoryId === null ? '' : objectId(body.categoryId, 'categoryId', 'category');
  if (has('brandId')) out.brandId = body.brandId === '' || body.brandId === null ? '' : objectId(body.brandId, 'brandId', 'brand');

  for (const key of ['price', 'salePrice']) {
    if (!has(key)) continue;
    const value = body[key];
    if (value === null || value === '') out[key] = null;
    else if (typeof value === 'number' || (isText(value) && value.trim() !== '')) out[key] = Number(value);
    else fail(key, 'This must be a number.');
    if (out[key] !== null && !Number.isFinite(out[key])) fail(key, 'This must be a number.');
  }
  if (has('weight')) {
    const weight = body.weight === null || body.weight === '' ? null : Number(body.weight);
    if (weight !== null && !(Number.isFinite(weight) && weight > 0 && weight <= 1000)) fail('weight', 'Weight must be between 0 and 1000 kg.');
    out.weight = weight;
  }

  for (const key of ['description', 'materials', 'care', 'specifications', 'benefits', 'useCases']) {
    if (has(key)) out[key] = lines(body[key], key, key === 'useCases' ? 'Use cases' : key[0].toUpperCase() + key.slice(1));
  }
  if (has('shortDescription')) out.shortDescription = lines(body.shortDescription, 'shortDescription', 'The short description');
  if (has('colors')) {
    out.colors = lines(body.colors, 'colors', 'Colours');
    if (out.colors.length > 30 || out.colors.some((c) => c.length > 40)) fail('colors', 'Use at most 30 colours, each with a short name.');
  }
  if (has('sizeGuide')) out.sizeGuide = sizeGuide(body.sizeGuide);
  for (const key of ['estimatedDelivery', 'shippingNotice', 'returnPolicy']) {
    if (has(key)) out[key] = text(body[key] ?? '', key, 'This text', 500);
  }
  if (has('images')) out.images = images(body.images, known);

  if (has('status')) {
    if (!STATUSES.includes(body.status)) fail('status', 'Unknown status.');
    out.status = body.status;
  }
  for (const key of ['isNew', 'isBestSeller']) {
    if (has(key)) out[key] = typeof body[key] === 'boolean' ? body[key] : fail(key, 'This must be yes or no.');
  }
  if (has('sizes')) out.sizes = sizes(body.sizes);

  return out;
}
