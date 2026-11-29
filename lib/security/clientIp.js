// lib/security/clientIp.js — the visitor's address, for request limits.
const LOCAL = /^(::1|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::ffff:(127|10|192\.168)\.|f[cd])/i;

/** Returns null when it cannot be told, so that no limit is shared by everyone. */
export function clientIp(req) {
  const direct = req.socket?.remoteAddress;
  if (direct && !LOCAL.test(direct)) return direct;
  // Behind a proxy: the last entry is the one the proxy added; earlier ones come
  // from the visitor and can say anything.
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return forwarded.at(-1) || req.headers['x-real-ip'] || direct || null;
}
