// components/admin/contact/labels.js — how email types and states are named.
import { NOTIFICATION_OPTIONS } from '@/lib/notifications/preferences';

export const TYPE_LABELS = {
  ...Object.fromEntries(NOTIFICATION_OPTIONS.map(({ key, label }) => [key, label])),
  confirmation: 'Confirmation link',
};

export const PERSON_STATUS = {
  subscribed: { label: 'Subscribed', tone: 'active' },
  pending: { label: 'Waiting to confirm', tone: 'pending' },
  unsubscribed: { label: 'Unsubscribed', tone: 'inactive' },
};

export const source = (person) =>
  person.hasAccount ? (person.usedSubscribeBox ? 'Account and subscribe box' : 'Customer account') : 'Subscribe box';
