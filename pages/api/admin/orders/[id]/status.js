// Moves an order to another status (PATCH { status, note, override }).
import { adminRoute } from '@/lib/api/adminRoute';
import { changeOrderStatus, getOrderDetail } from '@/lib/orders/admin';

export default adminRoute('Orders', {
  async PATCH(req, res, session) {
    const { status, note, override, isOverride } = req.body || {};
    const { emailSent } = await changeOrderStatus(req.query.id, { status, note, override: (override ?? isOverride) === true }, session);
    return res.status(200).json({ ...(await getOrderDetail(req.query.id)), emailSent });
  },
});
