// lib/notifications/people.js — the admin's list of subscribers: one row for each
// email address, whether it comes from an account, the subscribe box or both.
import NotificationLog from '@/models/NotificationLog';
import Subscriber from '@/models/Subscriber';
import { CAMPAIGNS } from './campaigns';
import { MARKETING_KEYS, normalizePreferences } from './preferences';
import { CONFIRMATION_EVENT, verifiedAccounts } from './subscribers';

const HISTORY_LIMIT = 100;
const SUBSCRIPTION_EVENTS = { $regex: /^(marketing|newsletter)\./ };

const topicsOn = (preferences) => MARKETING_KEYS.filter((key) => preferences?.[key]);

export async function listPeople() {
  const [users, subscribers] = await Promise.all([verifiedAccounts(), Subscriber.find().lean()]);
  const boxByEmail = new Map(subscribers.map((subscriber) => [subscriber.email, subscriber]));

  const people = users.map((user) => {
    const preferences = normalizePreferences(user.notificationPreferences);
    const topics = topicsOn(preferences);
    const box = boxByEmail.get(user.email);
    boxByEmail.delete(user.email);
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
      hasAccount: true,
      usedSubscribeBox: Boolean(box?.confirmedAt),
      status: topics.length ? 'subscribed' : 'unsubscribed',
      topics,
      orderUpdates: preferences.orderUpdates,
      since: user.createdAt || null,
    };
  });

  for (const box of boxByEmail.values()) {
    const topics = topicsOn(box.topics);
    const status = !box.confirmedAt ? 'pending' : topics.length ? 'subscribed' : 'unsubscribed';
    people.push({
      id: String(box._id),
      email: box.email,
      name: '',
      hasAccount: false,
      usedSubscribeBox: true,
      status,
      topics,
      orderUpdates: null,
      since: box.confirmedAt || box.createdAt,
    });
  }

  return people.sort((a, b) => new Date(b.since || 0) - new Date(a.since || 0));
}

export async function findPerson(id) {
  return (await listPeople()).find((person) => person.id === id) || null;
}

/** Per address: emails that arrived, and emails every attempt at which failed. */
export async function deliveryStats() {
  const rows = await NotificationLog.aggregate([
    { $match: { eventType: SUBSCRIPTION_EVENTS } },
    {
      $group: {
        _id: { to: '$recipient', event: '$eventType', ref: '$refId' },
        sent: { $max: { $cond: [{ $eq: ['$status', 'sent'] }, 1, 0] } },
        lastSentAt: { $max: { $cond: [{ $eq: ['$status', 'sent'] }, '$createdAt', null] } },
      },
    },
    {
      $group: {
        _id: '$_id.to',
        sent: { $sum: '$sent' },
        failed: { $sum: { $subtract: [1, '$sent'] } },
        lastSentAt: { $max: '$lastSentAt' },
      },
    },
  ]);
  return new Map(rows.map(({ _id, ...stats }) => [_id, stats]));
}

/** The latest subscription emails to one address, newest first. */
export async function emailHistory(email) {
  const logs = await NotificationLog.find({ recipient: email, eventType: SUBSCRIPTION_EVENTS })
    .sort({ createdAt: -1 })
    .limit(HISTORY_LIMIT)
    .lean();

  const titles = new Map();
  await Promise.all(
    Object.entries(CAMPAIGNS).map(async ([type, campaign]) => {
      const ids = logs.filter((log) => log.eventType === `marketing.${type}` && log.refId).map((log) => log.refId);
      if (!ids.length) return;
      const records = await campaign.Model.find({ _id: { $in: ids } }).lean();
      records.forEach((record) => titles.set(String(record._id), campaign.title(record)));
    })
  );

  return logs.map((log) => ({
    id: String(log._id),
    type: log.eventType === CONFIRMATION_EVENT ? 'confirmation' : log.eventType.replace('marketing.', ''),
    title: titles.get(String(log.refId)) || null,
    status: log.status,
    at: log.createdAt,
  }));
}
