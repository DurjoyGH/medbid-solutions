// lib/email/unsubscribe.js — signed links used in email: unsubscribe, and
// confirming a new subscription. A signature binds a link to one record and one
// purpose, so a link cannot be edited to affect anyone else.
// Unsubscribe links do not expire: an old email must still be able to unsubscribe.
import crypto from 'crypto';
import { siteLink } from './config';

function sign(value) {
  const key = process.env.NEXTAUTH_SECRET;
  if (!key) throw new Error('NEXTAUTH_SECRET is not set.');
  return crypto.createHmac('sha256', key).update(value).digest('hex');
}

function matches(expectedValue, token) {
  const expected = Buffer.from(sign(expectedValue));
  const given = Buffer.from(token);
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export function verifyUnsubscribeToken(userId, category, token) {
  if (typeof userId !== 'string' || typeof category !== 'string' || typeof token !== 'string') return false;
  return matches(`unsubscribe:${userId}:${category}`, token);
}

/** `ownerId` is a User or Subscriber id. */
export function unsubscribeLinks(ownerId, category) {
  const id = String(ownerId);
  const query = new URLSearchParams({ u: id, c: category, t: sign(`unsubscribe:${id}:${category}`) }).toString();
  return {
    page: siteLink(`/unsubscribe?${query}`), // for people: asks for confirmation
    oneClick: siteLink(`/api/email/unsubscribe?${query}`), // for mail providers
  };
}

// Includes the request time, so only the newest link of a subscriber works.
const confirmValue = (subscriber) => `confirm:${subscriber._id}:${subscriber.requestedAt.getTime()}`;

export const confirmLink = (subscriber) =>
  siteLink(`/subscribe/confirm?${new URLSearchParams({ s: String(subscriber._id), t: sign(confirmValue(subscriber)) })}`);

export const verifyConfirmToken = (subscriber, token) =>
  Boolean(subscriber?.requestedAt) && typeof token === 'string' && matches(confirmValue(subscriber), token);
