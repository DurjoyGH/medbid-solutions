// models/AuditLog.js
import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema(
  {
    adminUser: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null }, // null = system action
    action: { type: String, required: true }, // e.g. "order.status_changed", "coupon.created"
    targetEntity: { type: String, required: true }, // e.g. "Order", "Coupon"
    targetId: { type: String, required: true }, // stored as text since target ID types vary
    previousValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
    correlationId: { type: String },
  },
  { timestamps: true }
);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ adminUser: 1, createdAt: -1 });
AuditLogSchema.index({ targetEntity: 1, targetId: 1 });

export default mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
