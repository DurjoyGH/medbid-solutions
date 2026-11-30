// models/Subscriber.js — people who asked for email updates from the subscribe
// box. Nothing is sent to an address until its owner confirms it by email.
import mongoose from 'mongoose';
import { MARKETING_KEYS } from '../lib/notifications/preferences.js';

const SubscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    topics: Object.fromEntries(MARKETING_KEYS.map((key) => [key, { type: Boolean, default: true }])),
    confirmedAt: { type: Date, default: null },
    // Set while a confirmation link is waiting to be used; each link works once.
    requestedAt: { type: Date, default: null },
    // Only never-confirmed addresses carry this: MongoDB then removes them.
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SubscriberSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.Subscriber || mongoose.model('Subscriber', SubscriberSchema);
