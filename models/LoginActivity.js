// models/LoginActivity.js
import mongoose from 'mongoose';

const LoginActivitySchema = new mongoose.Schema(
  {
    adminUser: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
    email: { type: String, required: true },
    ipAddress: { type: String },
    browser: { type: String },
    os: { type: String },
    deviceType: { type: String },
    success: { type: Boolean, required: true },
    reason: { type: String, default: '' },
  },
  { timestamps: true }
);

LoginActivitySchema.index({ createdAt: -1 });
LoginActivitySchema.index({ adminUser: 1, createdAt: -1 });
LoginActivitySchema.index({ success: 1, createdAt: -1 });

export default mongoose.models.LoginActivity || mongoose.model('LoginActivity', LoginActivitySchema);
