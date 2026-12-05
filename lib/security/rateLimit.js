// lib/security/rateLimit.js — how often something may be done. The counters are
// in the database, so they hold across restarts and across several app processes.
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import RateLimit from '@/models/RateLimit';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Per-address limits are generous on purpose: many mobile customers share one.
export const LIMITS = {
  loginPerEmailAndIp: { max: 8, seconds: 15 * MINUTE },
  loginPerEmail: { max: 30, seconds: 15 * MINUTE },
  loginPerIp: { max: 100, seconds: 15 * MINUTE },
  codeEmailShort: { max: 4, seconds: 15 * MINUTE },
  codeEmailDaily: { max: 10, seconds: DAY },
  codeSendPerIp: { max: 20, seconds: HOUR },
  signupPerIp: { max: 20, seconds: HOUR },
  codeCheckPerIp: { max: 30, seconds: 15 * MINUTE },
  passwordChangePerUser: { max: 10, seconds: 15 * MINUTE },
  contactPerIp: { max: 10, seconds: HOUR },
  contactPerEmail: { max: 5, seconds: HOUR },
  subscribePerIp: { max: 10, seconds: HOUR },
  subscribePerEmail: { max: 3, seconds: DAY },
  confirmResendPerEmail: { max: 3, seconds: DAY },
  couponPerIp: { max: 30, seconds: 15 * MINUTE },
  trackPerIp: { max: 30, seconds: 15 * MINUTE },
  trackPerOrder: { max: 10, seconds: HOUR },
  trackPerPhone: { max: 20, seconds: HOUR },
  orderPerIp: { max: 20, seconds: HOUR },
  orderPerBuyer: { max: 8, seconds: HOUR },
  reviewPerIp: { max: 5, seconds: HOUR },
  reviewPerProduct: { max: 2, seconds: DAY },
};

function counterId(name, key, seconds) {
  const window = Math.floor(Date.now() / (seconds * 1000));
  // Hashed so that the collection holds no emails, phone numbers or addresses.
  const hash = crypto.createHash('sha256').update(String(key).toLowerCase()).digest('base64url');
  return { _id: `${name}:${hash}:${window}`, endsAt: (window + 1) * seconds * 1000 };
}

/**
 * Counts one use against each [limitName, key] rule, stopping at the first one
 * that is used up. Rules without a key (for example an unknown address) are
 * skipped. Returns 0 when allowed, otherwise the seconds to wait.
 */
export async function countLimits(rules) {
  await dbConnect();
  for (const [name, key] of rules) {
    if (!key) continue;
    const { max, seconds } = LIMITS[name];
    const { _id, endsAt } = counterId(name, key, seconds);
    const counter = await RateLimit.findOneAndUpdate(
      { _id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(endsAt) } },
      { upsert: true, new: true }
    ).lean();
    if (counter.count > max) return Math.max(Math.ceil((endsAt - Date.now()) / 1000), 1);
  }
  return 0;
}

/** For API routes: answers 429 and returns false when a limit is used up. */
export async function allowRequest(res, rules) {
  const wait = await countLimits(rules);
  if (!wait) return true;
  const minutes = Math.ceil(wait / MINUTE);
  const message = `Too many attempts. Please try again in ${minutes > 90 ? `${Math.ceil(minutes / 60)} hours` : `${minutes} minute${minutes === 1 ? '' : 's'}`}.`;
  res.setHeader('Retry-After', String(wait));
  res.status(429).json({ error: message, message });
  return false;
}

/** The rules for sending a sign-up or reset code to an email address. */
export const codeSendRules = (email, ip) => [
  ['codeSendPerIp', ip],
  ['codeEmailShort', email],
  ['codeEmailDaily', email],
];

export async function clearLimit(name, key) {
  if (!key) return;
  await RateLimit.deleteOne({ _id: counterId(name, key, LIMITS[name].seconds)._id });
}
