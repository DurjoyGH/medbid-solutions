// utils/escapeRegex.js — use for any typed text that becomes part of a pattern,
// so it is searched for as written.
export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
