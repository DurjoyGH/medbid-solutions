// models/AdminUser.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const AdminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    image: { type: String, default: '' },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    isActive: { type: Boolean, default: true },
    failedLoginCount: { type: Number, default: 0 },
    lockedUntil: { type: Date },
    invitePending: { type: Boolean, default: false }, // created, but has not chosen a password yet
    inviteTokenHash: { type: String, select: false },
    inviteExpiresAt: { type: Date },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

AdminUserSchema.index({ role: 1 });

AdminUserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

AdminUserSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.models.AdminUser || mongoose.model('AdminUser', AdminUserSchema);
