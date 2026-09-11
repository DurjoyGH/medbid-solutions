// models/NotificationLog.js
import mongoose from 'mongoose';

const NotificationLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    channel: { type: String, enum: ['email', 'sms', 'push'], required: true },
    eventType: { type: String, required: true }, // e.g. "order.placed", "order.shipped"
    recipient: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed'], required: true },
    providerResponse: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

NotificationLogSchema.index({ user: 1, createdAt: -1 });
NotificationLogSchema.index({ eventType: 1, createdAt: -1 });

export default mongoose.models.NotificationLog || mongoose.model('NotificationLog', NotificationLogSchema);
