// lib/notifications/campaigns.js — one-time announcements to subscribers.
import mongoose from 'mongoose';
import User from '@/models/User';
import NotificationLog from '@/models/NotificationLog';
import { normalizePreferences } from './preferences';

const BATCH_SIZE = 20;

/** Verified customers who currently have this preference on. */
function findSubscribers(category) {
  const field = `notificationPreferences.${category}`;
  // For on-by-default preferences, accounts that never saved a choice count as on.
  const wanted = normalizePreferences()[category] ? { $ne: false } : true;
  return User.find({ isVerified: true, email: { $nin: [null, ''] }, [field]: wanted })
    .select('name email')
    .lean();
}

async function deliver({ category, recipients, send, release }) {
  let delivered = 0;

  for (let start = 0; start < recipients.length; start += BATCH_SIZE) {
    const batch = recipients.slice(start, start + BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(send));
    delivered += results.filter((result) => result.status === 'fulfilled').length;

    await NotificationLog.insertMany(
      batch.map((user, index) => ({
        user: user._id,
        channel: 'email',
        eventType: `marketing.${category}`,
        recipient: user.email,
        status: results[index].status === 'fulfilled' ? 'sent' : 'failed',
        providerResponse: results[index].reason?.message || null,
      }))
    );
  }

  console.log(`[campaign:${category}] delivered ${delivered}/${recipients.length}`);
  // Nothing went out (e.g. SMTP down), so let the admin try again.
  if (delivered === 0) await release();
}

/**
 * Claims the record (so it cannot be announced twice) and sends in the
 * background; the request does not wait for the mail server.
 *
 * @returns {Promise<{status: number, body: object}>}
 */
export async function announce({ Model, id, filter = {}, populate = '', category, send, ineligible }) {
  if (!mongoose.isValidObjectId(id)) return { status: 404, body: { error: 'Not found.' } };

  const record = await Model.findOne({ _id: id }).lean();
  if (!record) return { status: 404, body: { error: 'Not found.' } };
  if (record.announcedAt) return { status: 409, body: { error: 'Subscribers have already been emailed about this.' } };

  const reason = await ineligible(record);
  if (reason) return { status: 400, body: { error: reason } };

  const recipients = await findSubscribers(category);
  if (recipients.length === 0) return { status: 400, body: { error: 'No customers are subscribed to these emails yet.' } };

  const announcedAt = new Date();
  const claimed = await Model.findOneAndUpdate({ ...filter, _id: id, announcedAt: null }, { announcedAt }, { new: true })
    .populate(populate)
    .lean();
  if (!claimed) return { status: 409, body: { error: 'Subscribers have already been emailed about this.' } };

  deliver({
    category,
    recipients,
    send: (user) => send(user, claimed),
    release: () => Model.updateOne({ _id: id }, { announcedAt: null }),
  }).catch((err) => console.error(`[campaign:${category}] failed:`, err));

  return { status: 202, body: { recipients: recipients.length, announcedAt } };
}
