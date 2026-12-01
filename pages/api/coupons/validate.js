// pages/api/coupons/validate.js
import dbConnect from '@/lib/mongodb';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import { couponTiming } from '@/lib/coupons/rules';
import { getAuthSession } from '@/lib/auth/rbac';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  await dbConnect();

  const { code, subtotal } = req.body || {};
  if (typeof code !== 'string' || !code.trim()) return res.status(400).json({ error: 'Coupon code is required.' });
  if (!(await allowRequest(res, [['couponPerIp', clientIp(req)]]))) return;

  const session = await getAuthSession(req, res);
  const userId = session?.user?.accountType === 'customer' ? session.user.id : null;

  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
  const now = new Date();

  if (!coupon || !coupon.isActive) return res.status(404).json({ error: 'Invalid coupon code.' });
  const timing = couponTiming(coupon, now);
  if (timing === 'scheduled') return res.status(400).json({ error: 'This coupon is not active yet.' });
  if (timing === 'expired') return res.status(400).json({ error: 'This coupon has expired.' });

  const minOrderValue = parseFloat(coupon.minOrderValue.toString());
  if (subtotal < minOrderValue) return res.status(400).json({ error: `This coupon requires a minimum order of ৳${minOrderValue.toLocaleString()}.` });

  const totalUsage = await CouponUsage.countDocuments({ coupon: coupon._id });
  if (coupon.maxUsageTotal && totalUsage >= coupon.maxUsageTotal) return res.status(400).json({ error: 'This coupon has reached its usage limit.' });

  if (userId && coupon.maxUsagePerCustomer) {
    const customerUsage = await CouponUsage.countDocuments({ coupon: coupon._id, user: userId });
    if (customerUsage >= coupon.maxUsagePerCustomer) return res.status(400).json({ error: 'You have already used this coupon.' });
  }

  return res.status(200).json({
    coupon: { code: coupon.code, type: coupon.discountType === 'percentage' ? 'Percentage' : 'Fixed', value: parseFloat(coupon.discountValue.toString()) },
  });
}
