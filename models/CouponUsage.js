// models/CouponUsage.js
import mongoose from 'mongoose';

const CouponUsageSchema = new mongoose.Schema(
  {
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = guest
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  },
  { timestamps: { createdAt: 'usedAt', updatedAt: false } }
);

CouponUsageSchema.index({ coupon: 1, order: 1 }, { unique: true }); // a coupon applies once per order
CouponUsageSchema.index({ coupon: 1, user: 1 }); // per-customer usage-limit enforcement query

export default mongoose.models.CouponUsage || mongoose.model('CouponUsage', CouponUsageSchema);
