// lib/notifications/campaigns.js — announcements of new products and coupons:
// who should get each one, who already has, and sending to those who have not.
// Every send goes through here, so nobody is emailed the same thing twice.
import mongoose from 'mongoose';
import '@/models/Brand'; // registered for the populate below
import '@/models/Category';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import NotificationLog from '@/models/NotificationLog';
import Product from '@/models/Product';
import { HttpError } from '@/lib/api/adminRoute';
import { couponTiming } from '@/lib/coupons/rules';
import { sendNewArrivalEmail, sendPromotionEmail } from '@/lib/email/emails';
import { pageWindow } from '@/utils/pagination';
import { acquireLock, extendLock, releaseLock } from './sendLock';
import { audience } from './subscribers';

const BATCH_SIZE = 20;
// The most one person's "not sent yet" list looks back over, per type.
const LIST_LIMIT = 100;
const DAY_MS = 24 * 60 * 60 * 1000;
// Logs written before they recorded what they were about belong to the
// announcement made within this time before them.
const LEGACY_WINDOW_MS = 60 * 60 * 1000;

/** Keyed by the preference that controls who receives them. */
export const CAMPAIGNS = {
  newArrivals: {
    Model: Product,
    entity: 'Product',
    permission: 'Products',
    populate: [
      { path: 'brand', select: 'name' },
      { path: 'category', select: 'name' },
    ],
    candidates: () => ({ isNew: true, status: 'Active' }),
    title: (product) => product.name,
    send: sendNewArrivalEmail,
    problem: async (product) =>
      product.status !== 'Active' || !product.isNew ? 'Only active products marked "New Arrival" can be announced.' : null,
  },
  promotions: {
    Model: Coupon,
    entity: 'Coupon',
    permission: 'Coupons & Discounts',
    populate: [],
    // A day's margin, because the last day counts whole (see lib/coupons/rules).
    candidates: () => ({ isActive: true, validFrom: { $lte: new Date(Date.now() + DAY_MS) }, validUntil: { $gte: new Date(Date.now() - DAY_MS) } }),
    title: (coupon) => `Coupon ${coupon.code}`,
    send: sendPromotionEmail,
    // Never advertise a code that checkout would reject.
    problem: async (coupon) => {
      const timing = couponTiming(coupon);
      if (!coupon.isActive) return 'This coupon is inactive.';
      if (timing === 'scheduled') return 'This coupon has not started yet.';
      if (timing === 'expired') return 'This coupon has expired.';
      if (coupon.maxUsageTotal && (await CouponUsage.countDocuments({ coupon: coupon._id })) >= coupon.maxUsageTotal) {
        return 'This coupon has reached its usage limit.';
      }
      return null;
    },
  },
};

export const campaignEvent = (type) => `marketing.${type}`;

export function findCampaign(type) {
  if (typeof type !== 'string' || !Object.hasOwn(CAMPAIGNS, type)) throw new HttpError(400, 'Unknown email type.');
  return CAMPAIGNS[type];
}

async function findRecord(campaign, id) {
  const record = typeof id === 'string' && mongoose.isValidObjectId(id) ? await campaign.Model.findById(id).populate(campaign.populate).lean() : null;
  if (!record) throw new HttpError(404, `${campaign.entity} not found.`);
  return record;
}

/** For each record id, a map of address → true (delivered) or false (every attempt failed). */
async function deliveries(type, records) {
  const rows = await NotificationLog.aggregate([
    { $match: { eventType: campaignEvent(type) } },
    {
      $group: {
        _id: { ref: { $ifNull: ['$refId', null] }, to: '$recipient', at: { $cond: [{ $ifNull: ['$refId', false] }, null, '$createdAt'] } },
        sent: { $max: { $cond: [{ $eq: ['$status', 'sent'] }, 1, 0] } },
      },
    },
  ]);

  const result = new Map(records.map((record) => [String(record._id), new Map()]));
  const announced = records.filter((record) => record.announcedAt);

  for (const { _id, sent } of rows) {
    const ids = _id.ref
      ? [String(_id.ref)]
      : announced
          .filter((record) => {
            const after = _id.at - record.announcedAt;
            return after >= 0 && after <= LEGACY_WINDOW_MS;
          })
          .map((record) => String(record._id));

    for (const id of ids) {
      const log = result.get(id);
      log?.set(_id.to, Boolean(sent) || log.get(_id.to) === true);
    }
  }
  return result;
}

const notYetSent = (people, log) => people.filter((person) => log.get(person.email) !== true);

/**
 * One page of the announcements that were made or could be made, newest first,
 * with delivery counts. Only the page asked for is counted.
 */
export async function campaignPage({ type, page, limit }) {
  const types = type ? [type] : Object.keys(CAMPAIGNS);
  const lists = await Promise.all(
    types.map(async (key) => {
      const campaign = findCampaign(key);
      const records = await campaign.Model.find({ $or: [campaign.candidates(), { announcedAt: { $ne: null } }] }).lean();
      return records.map((record) => ({ type: key, record }));
    })
  );
  // An id begins with the time the record was created.
  const all = lists.flat().sort((a, b) => String(b.record._id).localeCompare(String(a.record._id)));

  const window = pageWindow({ page, limit }, all.length);
  const shown = all.slice(window.start, window.start + window.pageSize);

  const counted = new Map();
  await Promise.all(
    [...new Set(shown.map((entry) => entry.type))].map(async (key) => {
      const records = shown.filter((entry) => entry.type === key).map((entry) => entry.record);
      counted.set(key, await Promise.all([audience(key), deliveries(key, records)]));
    })
  );

  const items = await Promise.all(
    shown.map(async ({ type: key, record }) => {
      const campaign = CAMPAIGNS[key];
      const [people, delivered] = counted.get(key);
      const log = delivered.get(String(record._id));
      const waiting = notYetSent(people, log);
      return {
        type: key,
        id: String(record._id),
        title: campaign.title(record),
        announcedAt: record.announcedAt || null,
        problem: await campaign.problem(record),
        subscribers: people.length,
        sent: [...log.values()].filter(Boolean).length,
        failed: waiting.filter((person) => log.has(person.email)).length,
        waiting: waiting.length,
      };
    })
  );

  return { items, total: all.length, page: window.page, pageSize: window.pageSize, totalPages: window.totalPages };
}

/** What this person could be sent now and has not received. */
export async function unsentFor({ email, topics }) {
  const lists = await Promise.all(
    topics.map(async (type) => {
      const campaign = findCampaign(type);
      const records = await campaign.Model.find(campaign.candidates()).sort({ _id: -1 }).limit(LIST_LIMIT).lean();
      const delivered = await deliveries(type, records);
      const open = records.filter((record) => delivered.get(String(record._id)).get(email) !== true);
      const problems = await Promise.all(open.map(campaign.problem));

      return open
        .filter((_, index) => !problems[index])
        .map((record) => ({
          type,
          id: String(record._id),
          title: campaign.title(record),
          announcedAt: record.announcedAt || null,
          failed: delivered.get(String(record._id)).has(email),
        }));
    })
  );
  // Failures first, then announcements they missed, then ones never announced.
  const rank = (item) => (item.failed ? 0 : item.announcedAt ? 1 : 2);
  return lists.flat().sort((a, b) => rank(a) - rank(b));
}

/** Sends in batches and records each result. Returns how many were accepted. */
async function deliver(type, record, recipients, lockKey) {
  const campaign = CAMPAIGNS[type];
  let delivered = 0;

  for (let start = 0; start < recipients.length; start += BATCH_SIZE) {
    const batch = recipients.slice(start, start + BATCH_SIZE);
    await extendLock(lockKey);
    const results = await Promise.allSettled(batch.map((person) => campaign.send(person, record)));
    delivered += results.filter((result) => result.status === 'fulfilled').length;

    await NotificationLog.insertMany(
      batch.map((person, index) => ({
        user: person.hasAccount ? person._id : null,
        channel: 'email',
        eventType: campaignEvent(type),
        refId: record._id,
        recipient: person.email,
        status: results[index].status === 'fulfilled' ? 'sent' : 'failed',
        providerResponse: results[index].reason?.message || null,
      }))
    );
  }
  return delivered;
}

async function lockFor(type, record) {
  const key = `${type}:${record._id}`;
  if (!(await acquireLock(key))) throw new HttpError(409, 'This email is being sent right now. Try again in a few minutes.');
  return key;
}

async function readyRecord(type, id) {
  const campaign = findCampaign(type);
  const record = await findRecord(campaign, id);
  const problem = await campaign.problem(record);
  if (problem) throw new HttpError(400, problem);
  return { campaign, record };
}

/**
 * Sends to every subscriber who has not received it. Returns at once; the
 * sending continues in the background.
 */
export async function sendToWaiting(type, id) {
  const { campaign, record } = await readyRecord(type, id);
  const lockKey = await lockFor(type, record);
  let started = false;

  try {
    const [people, delivered] = await Promise.all([audience(type), deliveries(type, [record])]);
    if (!people.length) throw new HttpError(400, 'Nobody is subscribed to these emails yet.');

    const log = delivered.get(String(record._id));
    const recipients = notYetSent(people, log);
    if (!recipients.length) throw new HttpError(409, 'Every subscriber has already received this.');

    const firstTime = !record.announcedAt;
    const announcedAt = record.announcedAt || new Date();
    if (firstTime) await campaign.Model.updateOne({ _id: record._id }, { announcedAt });

    deliver(type, record, recipients, lockKey)
      .then(async (count) => {
        console.log(`[campaign:${type}] delivered ${count}/${recipients.length}`);
        // Nothing has ever gone out (e.g. the mail server is down): not announced.
        if (firstTime && !count && ![...log.values()].some(Boolean)) {
          await campaign.Model.updateOne({ _id: record._id }, { announcedAt: null });
        }
      })
      .catch((err) => console.error(`[campaign:${type}] failed:`, err))
      .finally(() => releaseLock(lockKey));

    started = true;
    return { recipients: recipients.length, announcedAt };
  } finally {
    if (!started) await releaseLock(lockKey);
  }
}

/** The one-time "email subscribers" action on the product and coupon screens. */
export async function announce(type, id) {
  const record = await findRecord(findCampaign(type), id);
  if (record.announcedAt) throw new HttpError(409, 'Subscribers have already been emailed about this.');
  return sendToWaiting(type, id);
}

/** Sends one announcement to one subscriber who has not received it. */
export async function sendToOne(type, id, email) {
  const { record } = await readyRecord(type, id);
  const lockKey = await lockFor(type, record);

  try {
    const [people, delivered] = await Promise.all([audience(type), deliveries(type, [record])]);
    const person = people.find((entry) => entry.email === email);
    if (!person) throw new HttpError(400, 'This person is not subscribed to these emails.');
    if (delivered.get(String(record._id)).get(email) === true) throw new HttpError(409, 'They have already received this.');

    if (!(await deliver(type, record, [person], lockKey))) {
      throw new HttpError(502, 'The email could not be sent. Please try again later.');
    }
  } finally {
    await releaseLock(lockKey);
  }
}
