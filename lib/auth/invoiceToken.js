// lib/auth/invoiceToken.js — short-lived pass that lets the PDF renderer open
// one order's /invoice page. Signed with NEXTAUTH_SECRET, so it cannot be
// guessed, reused for another order, or used after it expires.
import crypto from 'crypto';

const LIFETIME_MS = 60 * 1000;

function sign(orderId, expires) {
  const key = process.env.NEXTAUTH_SECRET;
  if (!key) throw new Error('NEXTAUTH_SECRET is not set.');
  return crypto.createHmac('sha256', key).update(`invoice:${orderId}:${expires}`).digest('hex');
}

export function createInvoiceToken(orderId) {
  const expires = Date.now() + LIFETIME_MS;
  return `${expires}.${sign(orderId, expires)}`;
}

export function verifyInvoiceToken(orderId, token) {
  if (typeof token !== 'string') return false;
  const [expires, signature] = token.split('.');
  if (!signature || !(Number(expires) > Date.now())) return false;
  const expected = Buffer.from(sign(orderId, expires));
  const given = Buffer.from(signature);
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}
