// lib/content/validate.js — checks and cleans page content against its schema.
// Used by the editor and, again, by the server. Browser-safe.
//
// Content is plain text: React escapes it when it is shown, so no HTML is ever
// stored as markup. Only fields in the schema are kept.
import { ICON_NAMES } from './schema';

// Control characters other than tab and line breaks.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u2028\u2029]/g;
const IMAGE_HOSTS = ['res.cloudinary.com', 'picsum.photos'];
// A path on this site: one leading slash ("//" would leave it), no spaces or backslashes.
const SITE_PATH = /^\/(?!\/)[^\s\\]*$/;
const SLUG = /^[a-z0-9-]{0,80}$/;

export function isAllowedImage(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && IMAGE_HOSTS.includes(url.hostname) && !url.username && !url.port;
  } catch {
    return false;
  }
}

function check(field, value, path, errors) {
  const fail = (message) => {
    errors[path] = message;
  };

  if (field.type === 'group') {
    const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    return Object.fromEntries(Object.entries(field.fields).map(([name, child]) => [name, check(child, source[name], path ? `${path}.${name}` : name, errors)]));
  }

  if (field.type === 'list') {
    if (!Array.isArray(value)) {
      fail(`${field.label} must be a list.`);
      return [];
    }
    if (value.length > field.max) {
      fail(`Keep at most ${field.max}.`);
      return [];
    }
    if (value.length < field.min) fail(`Add at least ${field.min}.`);
    const items = value.map((item, i) => check(field.item, item, `${path}.${i}`, errors));
    if (field.unique) {
      const seen = new Set();
      items.forEach((item, i) => {
        const name = item[field.unique].toLowerCase();
        if (name && seen.has(name)) errors[`${path}.${i}.${field.unique}`] = 'This name is used twice.';
        seen.add(name);
      });
    }
    return items;
  }

  if (field.type === 'switch') return value !== false;

  if (field.type === 'icon') {
    if (!ICON_NAMES.includes(value)) fail('Choose an icon.');
    return ICON_NAMES.includes(value) ? value : ICON_NAMES[0];
  }

  if (value !== undefined && value !== null && typeof value !== 'string') {
    fail('Must be text.');
    return '';
  }
  let clean = String(value ?? '').replace(/\r\n?/g, '\n').replace(CONTROL, '').trim();
  if (field.type !== 'textarea') clean = clean.replace(/\s*\n\s*/g, ' ');
  if (field.type === 'category') {
    if (!SLUG.test(clean)) fail('Choose a category from the list.');
    return SLUG.test(clean) ? clean : '';
  }
  if (field.required && !clean) fail('This is required.');
  else if (field.max && clean.length > field.max) fail(`Keep it under ${field.max} characters.`);
  else if (field.type === 'link' && clean && !SITE_PATH.test(clean)) fail('Enter a page of this site, starting with "/", such as /shop.');
  else if (field.type === 'image' && clean && !isAllowedImage(clean)) fail('Upload a picture, or use a link to your own image library.');
  return clean;
}

/** { value, errors }: errors are keyed by path, such as "sections.0.items.1.text". */
export function validateContent(page, content) {
  const errors = {};
  const value = check({ type: 'group', fields: page.fields }, content, '', errors);
  return { value, errors };
}
