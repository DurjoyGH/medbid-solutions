// lib/email/unsubscribe.js — signed unsubscribe links. The signature binds one
// user to one preference, so a link cannot be edited to affect anyone else.
// Links do not expire: an old email must still be able to unsubscribe.
import crypto from 'crypto';
import { siteLink } from './config';

function sign(userId, category) {
  const key = process.env.NEXTAUTH_SECRET;
  if (!key) throw new Error('NEXTAUTH_SECRET is not set.');
  return crypto.createHmac('sha256', key).update(`unsubscribe:${userId}:${category}`).digest('hex');
}

export function verifyUnsubscribeToken(userId, category, token) {
  if (typeof userId !== 'string' || typeof category !== 'string' || typeof token !== 'string') return false;
  const expected = Buffer.from(sign(userId, category));
  const given = Buffer.from(token);
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export function unsubscribeLinks(userId, category) {
  const id = String(userId);
  const query = new URLSearchParams({ u: id, c: category, t: sign(id, category) }).toString();
  return {
    page: siteLink(`/unsubscribe?${query}`), // for people: asks for confirmation
    oneClick: siteLink(`/api/email/unsubscribe?${query}`), // for mail providers
  };
}
