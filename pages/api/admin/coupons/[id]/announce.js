// Emails a coupon to customers subscribed to "Promotions & Offers".
import { adminRoute } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { announce } from '@/lib/notifications/campaigns';

export default adminRoute('Coupons & Discounts', {
  async POST(req, res, session) {
    const result = await announce('promotions', req.query.id);
    await recordAudit(session, 'coupon.announced', 'Coupon', req.query.id, null, { recipients: result.recipients });
    return res.status(202).json(result);
  },
});
