// lib/notifications/subscribers.js — who wants marketing email. An address can
// come from a customer account, from the subscribe box, or both:
//   * a verified account's own preferences decide for it;
//   * otherwise a confirmed subscription does.
// Turning something off or on is applied to both, so they never disagree.
import mongoose from 'mongoose';
import Subscriber from '@/models/Subscriber';
import User from '@/models/User';
import NotificationLog from '@/models/NotificationLog';
import { sendSubscriptionConfirmEmail } from '@/lib/email/emails';
import { confirmLink, verifyConfirmToken } from '@/lib/email/unsubscribe';
import { MARKETING_KEYS, normalizePreferences } from './preferences';

const CONFIRM_DAYS = 30;
const CONFIRM_MS = CONFIRM_DAYS * 24 * 60 * 60 * 1000;
export const CONFIRMATION_EVENT = 'newsletter.confirmation';

const withTopics = (prefix, keys, value) => Object.fromEntries(keys.map((key) => [`${prefix}.${key}`, value]));

export const verifiedAccounts = () =>
  User.find({ isVerified: true, email: { $nin: [null, ''] } }).select('name email notificationPreferences createdAt').lean();

/** Everyone who currently wants this kind of email, once per address. */
export async function audience(category) {
  const [users, subscribers] = await Promise.all([
    verifiedAccounts(),
    Subscriber.find({ confirmedAt: { $ne: null }, [`topics.${category}`]: true }).select('email').lean(),
  ]);
  const accounts = new Set(users.map((user) => user.email));

  return [
    ...users
      .filter((user) => normalizePreferences(user.notificationPreferences)[category])
      .map((user) => ({ _id: user._id, email: user.email, name: user.name, hasAccount: true })),
    ...subscribers
      .filter((subscriber) => !accounts.has(subscriber.email))
      .map((subscriber) => ({ _id: subscriber._id, email: subscriber.email, name: '', hasAccount: false })),
  ];
}

/** Copies a change made in account settings to the same address's subscription. */
export async function syncSubscriber(email, changes) {
  const entries = Object.entries(changes).filter(([key]) => MARKETING_KEYS.includes(key));
  if (!email || !entries.length) return;
  await Subscriber.updateOne({ email }, { $set: Object.fromEntries(entries.map(([key, on]) => [`topics.${key}`, on])) });
}

export async function unsubscribe(email, keys = MARKETING_KEYS) {
  if (!email) return;
  await Promise.all([
    User.updateOne({ email }, { $set: withTopics('notificationPreferences', keys, false) }),
    // Also cancels a confirmation link that has not been used yet.
    Subscriber.updateOne({ email }, { $set: { ...withTopics('topics', keys, false), requestedAt: null } }),
  ]);
}

/**
 * Records a request from the subscribe box. Returns the subscriber to send a
 * confirmation to, or null when the address already gets everything.
 */
export async function requestSubscription(email) {
  const [account, existing] = await Promise.all([
    User.findOne({ email, isVerified: true }).select('notificationPreferences').lean(),
    Subscriber.findOne({ email }).lean(),
  ]);
  const current = account ? normalizePreferences(account.notificationPreferences) : existing?.confirmedAt ? existing.topics : null;
  if (current && MARKETING_KEYS.every((key) => current[key])) return null;

  const requestedAt = new Date();
  const set = { requestedAt, ...(existing?.confirmedAt ? {} : { expiresAt: new Date(requestedAt.getTime() + CONFIRM_MS) }) };
  try {
    return await Subscriber.findOneAndUpdate({ email }, { $set: set }, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
  } catch (err) {
    if (err.code === 11000) return null; // the same address was submitted twice at once
    throw err;
  }
}

/** Sends the confirmation and records the result. Never throws. */
export async function sendConfirmation(subscriber) {
  let failure = null;
  try {
    await sendSubscriptionConfirmEmail(subscriber.email, confirmLink(subscriber));
  } catch (err) {
    failure = err;
    console.error('Subscription confirmation email failed:', err.message);
  }
  try {
    await NotificationLog.create({
      channel: 'email',
      eventType: CONFIRMATION_EVENT,
      recipient: subscriber.email,
      status: failure ? 'failed' : 'sent',
      providerResponse: failure?.message || null,
    });
  } catch (err) {
    console.error('Notification log was not written:', err);
  }
  return !failure;
}

/** Returns false for a link that is wrong, used or too old. */
export async function confirmSubscription(id, token) {
  if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) return false;
  const subscriber = await Subscriber.findById(id).lean();
  if (!verifyConfirmToken(subscriber, token) || Date.now() - subscriber.requestedAt.getTime() > CONFIRM_MS) return false;

  const { modifiedCount } = await Subscriber.updateOne(
    { _id: subscriber._id, requestedAt: subscriber.requestedAt },
    { $set: { ...withTopics('topics', MARKETING_KEYS, true), confirmedAt: subscriber.confirmedAt || new Date(), requestedAt: null, expiresAt: null } }
  );
  if (!modifiedCount) return false;
  await User.updateOne({ email: subscriber.email }, { $set: withTopics('notificationPreferences', MARKETING_KEYS, true) });
  return true;
}
