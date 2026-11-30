// Emails a product to customers subscribed to "New Arrivals".
import { adminRoute } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { announce } from '@/lib/notifications/campaigns';

export default adminRoute('Products', {
  async POST(req, res, session) {
    const result = await announce('newArrivals', req.query.id);
    await recordAudit(session, 'product.announced', 'Product', req.query.id, null, { recipients: result.recipients });
    return res.status(202).json(result);
  },
});
