// utils/dhakaDay.js — calendar days in Bangladesh time, shared by the pages and
// the APIs. Bangladesh has no daylight saving, so a day always runs from +06:00 to +06:00.
// Safe to import in the browser.

export const OFFSET = '+06:00';
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });

/** "2026-12-31": the Bangladesh calendar day that holds this moment. */
export const dayOf = (value) => dayFormat.format(new Date(value));
export const startOfDay = (value) => new Date(`${dayOf(value)}T00:00:00.000${OFFSET}`);
export const endOfDay = (value) => new Date(`${dayOf(value)}T23:59:59.999${OFFSET}`);

/** Whether text is a real calendar day written "YYYY-MM-DD". */
export const isDay = (text) => {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  // "2026-13-45" is not a date at all, and "2026-02-30" rolls over to March.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
};
