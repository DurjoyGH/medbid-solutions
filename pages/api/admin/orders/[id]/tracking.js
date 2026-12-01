// Sets (or clears) the tracking reference of a parcel sent by another courier.
import { adminRoute } from '@/lib/api/adminRoute';
import { getOrderDetail, setTrackingReference } from '@/lib/orders/admin';

export default adminRoute('Orders', {
  async PATCH(req, res, session) {
    await setTrackingReference(req.query.id, req.body?.reference, session);
    return res.status(200).json(await getOrderDetail(req.query.id));
  },
});
