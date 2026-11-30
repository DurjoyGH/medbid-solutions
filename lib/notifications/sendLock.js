// lib/notifications/sendLock.js — one send of a given announcement at a time,
// across requests and app processes.
import SendLock from '@/models/SendLock';

const LOCK_MS = 10 * 60 * 1000;
const until = () => new Date(Date.now() + LOCK_MS);

export async function acquireLock(key) {
  try {
    // Takes over an expired lock; a live one makes the insert collide.
    await SendLock.updateOne({ _id: key, expiresAt: { $lt: new Date() } }, { $set: { expiresAt: until() } }, { upsert: true });
    return true;
  } catch (err) {
    if (err.code === 11000) return false;
    throw err;
  }
}

export const extendLock = (key) => SendLock.updateOne({ _id: key }, { $set: { expiresAt: until() } });

export async function releaseLock(key) {
  try {
    await SendLock.deleteOne({ _id: key });
  } catch (err) {
    console.error(`Send lock "${key}" was not released:`, err);
  }
}
