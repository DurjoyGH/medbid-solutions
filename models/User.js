// models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MARKETING_KEYS, NOTIFICATION_OPTIONS } from '../lib/notifications/preferences.js';
import Subscriber from './Subscriber.js';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // Set once at sign-up (manual or social) and never changed: `immutable`
    // drops it from later saves and updates, and the hooks below cover the rest.
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true, immutable: true },
    // Not unique: accounts may share a phone number. Email identifies the account.
    phone: { type: String, trim: true },
    password: { type: String, required: true, select: false }, // required even for social-only accounts (random, unusable) — see NOTE below
    image: { type: String, default: '' },

    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String, select: false },
    verificationCodeExpiresAt: { type: Date, select: false },
    verificationAttempts: { type: Number, default: 0, select: false },
    resetToken: { type: String, select: false },
    resetTokenExpiry: { type: Date, select: false },
    resetAttempts: { type: Number, default: 0, select: false },
    autoLoginToken: { type: String, select: false },
    autoLoginTokenExpiresAt: { type: Date, select: false },

    // FR-001: social login identity linking (Google/Facebook)
    oauthAccounts: [
      {
        provider: { type: String, enum: ['google', 'facebook'], required: true },
        providerUserId: { type: String, required: true },
        _id: false,
      },
    ],

    preferredLocale: { type: String, enum: ['en', 'bn'], default: 'en' }, // FR-030
    darkModeEnabled: { type: Boolean, default: false }, // FR-031

    notificationPreferences: Object.fromEntries(
      NOTIFICATION_OPTIONS.map(({ key, defaultValue }) => [key, { type: Boolean, default: defaultValue }])
    ),

    lastLogin: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ 'oauthAccounts.provider': 1, 'oauthAccounts.providerUserId': 1 });

// `immutable` does not cover whole-document replacement, $rename or pipeline
// updates, so those are refused for users altogether.
const LOCKED = 'This operation is not allowed on users because email cannot be changed.';
const rewritesEmail = (update) => Array.isArray(update) || Object.entries(update?.$rename || {}).flat().includes('email');

UserSchema.pre(['replaceOne', 'findOneAndReplace'], function (next) {
  next(new Error(LOCKED));
});
UserSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function (next) {
  next(rewritesEmail(this.getUpdate()) || this.getOptions().strict === false ? new Error(LOCKED) : undefined);
});
UserSchema.pre('bulkWrite', function (next, operations) {
  const unsafe = operations.some((op) => op.replaceOne || [op.updateOne, op.updateMany].some((u) => u && (rewritesEmail(u.update) || u.strict === false)));
  next(unsafe ? new Error(LOCKED) : undefined);
});
// CHECK equivalent: at least one contact method must exist
UserSchema.pre('validate', function (next) {
  if (!this.email && !this.phone) {
    return next(new Error('A user must have an email or a phone number.'));
  }
  next();
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Someone who subscribed before registering keeps what they chose then.
UserSchema.pre('save', async function () {
  if (!this.isNew || !this.email) return;
  const subscriber = await Subscriber.findOne({ email: this.email, confirmedAt: { $ne: null } }).lean();
  if (!subscriber) return;
  for (const key of MARKETING_KEYS) this.set(`notificationPreferences.${key}`, subscriber.topics[key]);
});

UserSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// NOTE (Step 3): NextAuth's authorize() currently checks a single User
// collection for both customers and admins (via a `role` field that no
// longer exists here). It needs to check User for customer login and
// AdminUser (below) separately for admin login — this is a real breaking
// change to existing backend code, not just a new field.
export default mongoose.models.User || mongoose.model('User', UserSchema);