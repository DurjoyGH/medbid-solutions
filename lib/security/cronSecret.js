// lib/security/cronSecret.js — the check for routes called by scheduled jobs and
// maintenance commands with "Authorization: Bearer <CRON_SECRET>".
import crypto from 'crypto';

/**
 * Compared through hashes of equal length in constant time, so the time an answer
 * takes says nothing about how much of a guess was right. False when unset.
 */
export function hasCronSecret(req) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers?.authorization;
  if (!secret || typeof given !== 'string') return false;
  const hash = (value) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(given), hash(`Bearer ${secret}`));
}
