// lib/catalog/schema.js — what a brand or a category may contain. One definition for
// the forms, the APIs and the models. Safe to import in the browser.
import { slugify } from '../utils/slugify.js';

export const CATALOG_LIMITS = { name: 60, description: 300, logo: 500 };

const text = (value) => (typeof value === 'string' ? value.trim() : null);

/** The part of an address made from a name; empty when the name has no letters or digits A–Z. */
export const slugOf = (name) => slugify(String(name || ''));

function parseName(body, errors) {
  const name = text(body.name);
  if (!name) errors.name = 'Enter a name.';
  else if (name.length > CATALOG_LIMITS.name) errors.name = `Keep the name under ${CATALOG_LIMITS.name} characters.`;
  else if (!slugOf(name)) errors.name = 'Use at least one letter (A–Z) or digit: the name becomes part of the web address.';
  return name;
}

function parseDescription(body, errors) {
  const description = body.description == null ? '' : text(body.description);
  if (description === null || description.length > CATALOG_LIMITS.description) errors.description = `Keep it under ${CATALOG_LIMITS.description} characters.`;
  return description;
}

function parseStatus(body, errors) {
  // Older callers send "Active"/"Inactive"; new ones send true/false.
  if (body.isActive === true || body.status === 'Active') return true;
  if (body.isActive === false || body.status === 'Inactive') return false;
  if (body.isActive === undefined && body.status === undefined) return true;
  errors.status = 'Choose Active or Inactive.';
  return true;
}

const asBody = (input) => (input && typeof input === 'object' && !Array.isArray(input) ? input : {});

/**
 * @param {{ allowedLogo?: (url: string) => boolean }} options  Decides which picture links are ours.
 * @returns {{ values: object | null, errors: Record<string, string> }}
 */
export function parseBrandInput(input, { allowedLogo = () => true } = {}) {
  const body = asBody(input);
  const errors = {};
  const name = parseName(body, errors);
  const description = parseDescription(body, errors);
  const isActive = parseStatus(body, errors);

  let logo = '';
  if (body.logo != null && body.logo !== '') {
    logo = text(body.logo);
    if (logo === null || logo.length > CATALOG_LIMITS.logo || !/^https:\/\/\S+$/.test(logo) || !allowedLogo(logo)) {
      errors.logo = 'Upload the logo here, to your own image library.';
      logo = '';
    }
  }

  if (Object.keys(errors).length) return { values: null, errors };
  return { errors, values: { name, description, logo, isActive } };
}

export function parseCategoryInput(input) {
  const body = asBody(input);
  const errors = {};
  const name = parseName(body, errors);
  const description = parseDescription(body, errors);
  const isActive = parseStatus(body, errors);
  if (Object.keys(errors).length) return { values: null, errors };
  return { errors, values: { name, description, isActive } };
}
