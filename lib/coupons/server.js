// lib/coupons/server.js — loading and shaping coupons for the admin APIs.
import mongoose from 'mongoose';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import { HttpError } from '@/lib/api/adminRoute';
import { couponStatus, dayOf } from './rules';

const amount = (value) => Number(String(value ?? 0)) || 0;

/** The shape the admin screen and form use. */
export function toCoupon(coupon, used) {
  const status = couponStatus({ ...coupon, used });
  return {
    id: String(coupon._id),
    code: coupon.code,
    type: coupon.discountType === 'percentage' ? 'Percentage' : 'Fixed',
    value: amount(coupon.discountValue),
    minOrder: amount(coupon.minOrderValue),
    usageLimit: coupon.maxUsageTotal || 0, // 0 means unlimited
    maxUsagePerCustomer: coupon.maxUsagePerCustomer || 0,
    validFrom: coupon.validFrom ? dayOf(coupon.validFrom) : '',
    validUntil: coupon.validUntil ? dayOf(coupon.validUntil) : '',
    description: coupon.description || '',
    status: coupon.isActive ? 'Active' : 'Inactive', // the admin's switch
    effectiveStatus: status, // what customers actually get right now
    used,
    announcedAt: coupon.announcedAt || null,
    // Customers have seen or used the code, so it must not change under them.
    codeLocked: used > 0 || Boolean(coupon.announcedAt),
  };
}

/** How many times each coupon has been used, by coupon id. */
export async function usageCounts() {
  const rows = await CouponUsage.aggregate([{ $group: { _id: '$coupon', used: { $sum: 1 } } }]);
  return new Map(rows.map((row) => [String(row._id), row.used]));
}

export async function findCoupon(id) {
  const coupon = typeof id === 'string' && mongoose.isValidObjectId(id) ? await Coupon.findById(id).lean() : null;
  if (!coupon) throw new HttpError(404, 'Coupon not found.');
  return coupon;
}

export const usedCount = (coupon) => CouponUsage.countDocuments({ coupon: coupon._id });
