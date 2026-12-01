// utils/format.js — locale-stable formatting (same output on server and client).
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function formatPrice(value) {
  const raw = value != null && typeof value === 'object' && '$numberDecimal' in value ? value.$numberDecimal : value;
  const n = Number(raw);
  if (raw == null || Number.isNaN(n)) return '৳—';
  return `৳${number.format(n)}`;
}

export function formatNumber(value) {
  const n = Number(value);
  return Number.isNaN(n) ? '—' : number.format(n);
}

const dateFmt = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : dateFmt.format(d);
}

/** "out_for_delivery" -> "Out for delivery" */
export function formatStatus(status) {
  const text = String(status || '').replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Fixed to Bangladesh time so a page rendered on a UTC server matches the browser.
const dateTimeFmt = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' });
export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : dateTimeFmt.format(d);
}

export function discountPercent(price, salePrice) {
  if (!price || !salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

// A calendar day written "2026-12-31" (Bangladesh time), shown as "Dec 31, 2026"
// wherever the reader is.
const dayFmt = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Dhaka' });
export function formatDay(day) {
  if (!day) return '—';
  const d = new Date(`${day}T12:00:00+06:00`);
  return Number.isNaN(d.getTime()) ? '—' : dayFmt.format(d);
}
