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

export function discountPercent(price, salePrice) {
  if (!price || !salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}
