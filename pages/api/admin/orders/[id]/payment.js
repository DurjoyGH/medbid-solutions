// Confirms that the cash for a Cash on Delivery order has been received.
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { confirmCashPayment, getOrderDetail } from '@/lib/orders/admin';

export default adminRoute('Orders', {
  async PATCH(req, res, session) {
    if (req.body?.action !== 'confirm_cash') throw new HttpError(400, 'Unknown action.');
    await confirmCashPayment(req.query.id, session);
    return res.status(200).json(await getOrderDetail(req.query.id));
  },
});
