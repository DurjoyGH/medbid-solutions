// lib/auth/adminInvite.js — one-time "set your password" links for admins.
// No password is ever emailed, and only a hash of the link token is stored.
import crypto from 'crypto';
import mongoose from 'mongoose';
import AdminUser from '@/models/AdminUser';
import { siteLink } from '@/lib/email/config';

export const LINK_LIFETIME_HOURS = 24;
const LIFETIME_MS = LINK_LIFETIME_HOURS * 60 * 60 * 1000;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

/** True if a link was issued in the last minute (stops repeated sending). */
export const wasJustSent = (account) =>
  Boolean(account.inviteExpiresAt) && account.inviteExpiresAt.getTime() - Date.now() > LIFETIME_MS - 60 * 1000;

/** Replaces any earlier link. */
export async function issuePasswordLink(accountId) {
  const token = crypto.randomBytes(32).toString('base64url');
  await AdminUser.updateOne(
    { _id: accountId },
    { inviteTokenHash: hashToken(token), inviteExpiresAt: new Date(Date.now() + LIFETIME_MS) }
  );
  return siteLink(`/auth/admin-password?${new URLSearchParams({ id: String(accountId), token })}`);
}

/** @returns {Promise<object|null>} the account, or null if the link is invalid, used or expired. */
export async function redeemPasswordLink(id, token, password) {
  if (!mongoose.isValidObjectId(id) || typeof token !== 'string' || !token) return null;

  const account = await AdminUser.findById(id).select('+inviteTokenHash');
  if (!account?.inviteTokenHash || !account.isActive || !(account.inviteExpiresAt > new Date())) return null;

  const expected = Buffer.from(account.inviteTokenHash);
  const given = Buffer.from(hashToken(token));
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;

  account.password = password; // hashed by the model
  account.inviteTokenHash = undefined;
  account.inviteExpiresAt = undefined;
  account.invitePending = false;
  account.failedLoginCount = 0;
  account.lockedUntil = undefined;
  await account.save();
  return account;
}
