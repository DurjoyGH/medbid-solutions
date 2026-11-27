import dbConnect from '@/lib/mongodb';
import { recordAudit } from '@/lib/audit';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== 'PUT' && req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (req.method === 'PUT') {
      const { code, type, value, minOrder, usageLimit, maxUsagePerCustomer, validFrom, validUntil, description, status } = req.body;

      if (!code || !value) {
        return res.status(400).json({ message: 'Code and value are required.' });
      }

      const existing = await Coupon.findOne({ code: code.toUpperCase(), _id: { $ne: id } });
      if (existing) {
        return res.status(409).json({ message: 'Another coupon with this code already exists.' });
      }

      const dbValidFrom = validFrom ? new Date(validFrom) : new Date();
      const dbValidUntil = new Date(validUntil);

      if (dbValidFrom >= dbValidUntil) {
         return res.status(400).json({ message: '"Valid From" must be before "Valid Until".' });
      }

      const updatedCoupon = await Coupon.findByIdAndUpdate(
        id,
        {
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
        },
        { new: true }
      );

      if (!updatedCoupon) return res.status(404).json({ message: 'Coupon not found' });
      await recordAudit(session, 'coupon.updated', 'Coupon', updatedCoupon.code, null, { type, value, validUntil, status });
      return res.status(200).json({ message: 'Coupon updated successfully' });
    }

    if (req.method === 'DELETE') {
      const deleted = await Coupon.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Coupon not found' });
      await recordAudit(session, 'coupon.deleted', 'Coupon', deleted.code, { active: deleted.isActive }, null);
      
      // Optionally delete usage records too, but usually it's better to keep them or not delete coupons if used
      // await CouponUsage.deleteMany({ coupon: id });
      
      return res.status(200).json({ message: 'Coupon deleted successfully' });
    }
  } catch (err) {
    console.error('Error handling coupon by id:', err);
    return res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
}
