// lib/products/bulkCsv.js — the bulk-import CSV format. Browser-safe, and
// shared with the API so the page, the template and the server cannot drift.
import { NO_SIZE } from './validation';

export const MAX_BULK_ROWS = 200;
export const MAX_FILE_BYTES = 1024 * 1024;
export const EXAMPLE_SKU_PREFIX = 'EXAMPLE-';

/** What "Add Product" requires. The category is chosen on the page. */
export const REQUIRED_COLUMNS = [
  { key: 'name', label: 'Product name', example: 'Wireless Earbuds Pro' },
  { key: 'sku', label: 'A unique product code', example: 'NM-ELC-010' },
  { key: 'price', label: 'Price in ৳, numbers only', example: '3200' },
  { key: 'type', label: 'A type from the selected category', example: 'Audio' },
  { key: 'brand', label: 'An existing, active brand', example: 'LUMORA' },
  { key: 'stock', label: 'One number, or Size:Quantity pairs separated by |', example: '25  or  Small:10|Large:5' },
];

/** Not in the template; used only if a file adds them. */
export const OPTIONAL_COLUMNS = [
  'salePrice', 'colors', 'shortDescription', 'description', 'materials', 'specifications', 'care', 'benefits', 'useCases',
];

export const ALL_COLUMNS = [...REQUIRED_COLUMNS.map((column) => column.key), ...OPTIONAL_COLUMNS];

/** Splits CSV text into records of fields (RFC 4180 quoting). */
function parseRecords(text) {
  const records = [];
  let record = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else quoted = false;
    } else if (char === '"' && field === '') quoted = true;
    else if (char === ',') {
      record.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      records.push([...record, field]);
      record = [];
      field = '';
    } else field += char;
  }

  if (quoted) throw new Error('A quotation mark is never closed. Check the file and try again.');
  if (field !== '' || record.length) records.push([...record, field]);
  return records;
}

/**
 * @returns {{rows: object[], ignored: string[]}} Each row keeps its spreadsheet line number.
 * @throws {Error} with a message fit to show the admin.
 */
export function parseBulkCSV(text) {
  // Excel's "CSV UTF-8" starts with a byte-order mark.
  const records = parseRecords(String(text).replace(/^﻿/, ''));
  if (!records.length) throw new Error('The file is empty.');

  const [header, ...body] = records;
  if (header.length === 1 && header[0].includes(';')) {
    throw new Error('This file is separated by semicolons. Save it as a comma-separated CSV.');
  }

  const known = new Map(ALL_COLUMNS.map((key) => [key.toLowerCase(), key]));
  const keys = header.map((name) => known.get(name.trim().toLowerCase()) || null);

  const missing = REQUIRED_COLUMNS.map((column) => column.key).filter((key) => !keys.includes(key));
  if (missing.length) throw new Error(`Missing column(s): ${missing.join(', ')}. Download the template to see the format.`);

  const repeated = keys.find((key, index) => key && keys.indexOf(key) !== index);
  if (repeated) throw new Error(`The "${repeated}" column appears twice.`);

  const rows = body
    .map((record, index) => ({ record, line: index + 2 }))
    .filter(({ record }) => record.some((cell) => cell.trim() !== ''))
    .map(({ record, line }) => {
      const row = { line };
      keys.forEach((key, i) => {
        if (key) row[key] = (record[i] || '').trim();
      });
      return row;
    });

  if (!rows.length) throw new Error('The file has a header but no products.');
  if (rows.length > MAX_BULK_ROWS) throw new Error(`Import at most ${MAX_BULK_ROWS} products per file (this one has ${rows.length}).`);

  return { rows, ignored: header.filter((name, i) => name.trim() && !keys[i]).map((name) => name.trim()) };
}

/** "25" -> single quantity; "Small:10|Large:5" -> one entry per size. Null if unreadable. */
export function parseStock(value) {
  const text = String(value || '').trim();
  if (/^\d{1,7}$/.test(text)) return [{ size: NO_SIZE, quantity: Number(text) }];

  const sizes = text
    .split('|')
    .filter((part) => part.trim())
    .map((part) => {
      const match = part.match(/^\s*([^:]{1,40}?)\s*:\s*(\d{1,7})\s*$/);
      // "No Size" is how a single quantity is stored, so it cannot name a size.
      return match && match[1] !== NO_SIZE ? { size: match[1], quantity: Number(match[2]) } : null;
    });

  return sizes.length && sizes.every(Boolean) ? sizes : null;
}

const csvCell = (value) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** Header plus two example rows, using a type and brand that exist in this shop. */
export function buildTemplate({ type, brand }) {
  const header = REQUIRED_COLUMNS.map((column) => column.key);
  const examples = [
    ['Example product with one quantity', `${EXAMPLE_SKU_PREFIX}1`, '3200', type, brand, '25'],
    ['Example product with sizes', `${EXAMPLE_SKU_PREFIX}2`, '1500', type, brand, 'Small:10|Large:5'],
  ];
  // The byte-order mark makes Excel read the file as UTF-8.
  return `﻿${[header, ...examples].map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
}
