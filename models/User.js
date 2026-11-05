// models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    phone: { type: String, unique: true, sparse: true, trim: true },
    password: { type: String, required: true, select: false }, // required even for social-only accounts (random, unusable) — see NOTE below
    image: { type: String, default: '' },

    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String, select: false },
    verificationCodeExpiresAt: { type: Date, select: false },
    resetToken: { type: String, select: false },
    resetTokenExpiry: { type: Date, select: false },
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

    notificationPreferences: {
      emailEnabled: { type: Boolean, default: true },
      smsEnabled: { type: Boolean, default: true },
      pushEnabled: { type: Boolean, default: true },
    },

    lastLogin: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ 'oauthAccounts.provider': 1, 'oauthAccounts.providerUserId': 1 });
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

UserSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// NOTE (Step 3): NextAuth's authorize() currently checks a single User
// collection for both customers and admins (via a `role` field that no
// longer exists here). It needs to check User for customer login and
// AdminUser (below) separately for admin login — this is a real breaking
// change to existing backend code, not just a new field.
export default mongoose.models.User || mongoose.model('User', UserSchema);