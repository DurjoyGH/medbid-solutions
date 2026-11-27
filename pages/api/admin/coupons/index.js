import dbConnect from '@/lib/mongodb';
import { recordAudit } from '@/lib/audit';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (req.method === 'GET') {
      const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
      
      const formattedCoupons = await Promise.all(
        coupons.map(async (c) => {
          const usedCount = await CouponUsage.countDocuments({ coupon: c._id });

          const discountValue = c.discountValue != null && typeof c.discountValue === 'object'
            ? parseFloat(c.discountValue.toString())
            : parseFloat(c.discountValue) || 0;

          const minOrderValue = c.minOrderValue != null && typeof c.minOrderValue === 'object'
            ? parseFloat(c.minOrderValue.toString())
            : parseFloat(c.minOrderValue) || 0;

          return {
            id: c._id.toString(),
            code: c.code,
            type: c.discountType === 'percentage' ? 'Percentage' : 'Fixed',
            value: discountValue,
            minOrder: minOrderValue,
            usageLimit: c.maxUsageTotal || 0, // 0 in frontend means unlimited
            maxUsagePerCustomer: c.maxUsagePerCustomer || 0,
            validFrom: c.validFrom ? c.validFrom.toISOString().split('T')[0] : '',
            validUntil: c.validUntil ? c.validUntil.toISOString().split('T')[0] : '',
            description: c.description,
            status: c.isActive ? 'Active' : 'Inactive',
            used: usedCount,
            announcedAt: c.announcedAt || null,
          };
        })
      );
      return res.status(200).json(formattedCoupons);
    }

    if (req.method === 'POST') {
      const { code, type, value, minOrder, usageLimit, maxUsagePerCustomer, validFrom, validUntil, description, status } = req.body;

      if (!code || !value) {
        return res.status(400).json({ message: 'Code and value are required.' });
      }

      const exists = await Coupon.findOne({ code: code.toUpperCase() });
      if (exists) {
        return res.status(409).json({ message: 'Coupon code already exists.' });
      }

      const dbValidFrom = validFrom ? new Date(validFrom) : new Date();
      const dbValidUntil = new Date(validUntil);

      if (dbValidFrom >= dbValidUntil) {
         return res.status(400).json({ message: '"Valid From" must be before "Valid Until".' });
      }

      const coupon = await Coupon.create({
        code: code.toUpperCase(),
        discountType: type === 'Percentage' ? 'percentage' : 'fixed',
        discountValue: Number(value),
        minOrderValue: Number(minOrder) || 0,
        maxUsageTotal: Number(usageLimit) > 0 ? Number(usageLimit) : null,
        maxUsagePerCustomer: Number(maxUsagePerCustomer) > 0 ? Number(maxUsagePerCustomer) : null,
        validFrom: dbValidFrom,
        validUntil: dbValidUntil,
        isActive: status === 'Active',
        description: description || ''
      });

      await recordAudit(session, 'coupon.created', 'Coupon', coupon.code, null, { type, value, validUntil, status });
      return res.status(201).json(coupon);
    }
  } catch (err) {
    console.error('Error handling coupons:', err);
    return res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
}
