// Emails a coupon to customers subscribed to "Promotions & Offers".
import dbConnect from '@/lib/mongodb';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { sendPromotionEmail } from '@/lib/email/emails';
import { announce } from '@/lib/notifications/campaigns';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = await requireAdmin(req, res, 'Coupons & Discounts');
  if (!session) return;

  try {
    await dbConnect();
    const { id } = req.query;
    const result = await announce({
      Model: Coupon,
      id,
      category: 'promotions',
      send: sendPromotionEmail,
      // Never advertise a code that checkout would reject.
      ineligible: async (coupon) => {
        const now = new Date();
        if (!coupon.isActive) return 'This coupon is inactive.';
        if (now < coupon.validFrom) return 'This coupon has not started yet.';
        if (now > coupon.validUntil) return 'This coupon has expired.';
        if (coupon.maxUsageTotal && (await CouponUsage.countDocuments({ coupon: coupon._id })) >= coupon.maxUsageTotal) {
          return 'This coupon has reached its usage limit.';
        }
        return null;
      },
    });

    if (result.status === 202) {
      await AuditLog.create({
        adminUser: session.user.id, action: 'coupon.announced', targetEntity: 'Coupon', targetId: id,
        previousValue: null, newValue: { recipients: result.body.recipients },
      });
    }
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Coupon announcement failed:', err);
    return res.status(500).json({ error: 'Could not send the announcement.' });
  }
}
