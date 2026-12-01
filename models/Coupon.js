// models/Coupon.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const CouponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: money({ required: true }),
    minOrderValue: money({ default: 0 }),
    maxUsageTotal: { type: Number, default: null }, // null = unlimited
    maxUsagePerCustomer: { type: Number, default: null }, // FR-015's explicit "per customer" limit — was entirely missing before
    validFrom: { type: Date, required: true }, // was optional before — DB Design requires both bounds
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    description: { type: String, default: '' },
    announcedAt: { type: Date, default: null }, // set once subscribers have been emailed
  },
  MONEY_SCHEMA_OPTIONS
);

CouponSchema.index({ isActive: 1, validFrom: 1, validUntil: 1 });
CouponSchema.pre('validate', function (next) {
  if (this.validFrom && this.validUntil && this.validFrom >= this.validUntil) {
    return next(new Error('validFrom must be before validUntil.'));
  }
  const value = Number(String(this.discountValue));
  if (!(value > 0) || (this.discountType === 'percentage' && value > 100)) {
    return next(new Error('discountValue must be above 0, and at most 100 for a percentage.'));
  }
  next();
});

export default mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);
