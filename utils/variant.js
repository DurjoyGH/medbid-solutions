// utils/variant.js — products without sizes/colours are stored with placeholders
// such as "No Size"; these helpers keep those out of the UI.
const PLACEHOLDERS = new Set(['no size', 'none', 'null', 'undefined', 'n/a', '-', 'default']);

export function cleanVariant(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  return PLACEHOLDERS.has(text.toLowerCase()) ? '' : text;
}

/** "Size: M · Color: Red", only for the parts that exist ('' when neither does). */
export function variantLabel(item) {
  const size = cleanVariant(item?.sizeLabel || item?.sizeSnapshot);
  const color = cleanVariant(item?.colorLabel || item?.colorSnapshot);
  return [size && `Size: ${size}`, color && `Color: ${color}`].filter(Boolean).join(' · ');
}

/** Full delivery address on one line, skipping blank parts. */
export function formatAddress(address) {
  return [address?.address, address?.area, address?.zone, address?.city].filter(Boolean).join(', ');
}
