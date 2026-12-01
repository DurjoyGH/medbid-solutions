// Marks one order as read or unread (PATCH { isRead }).
import { adminRoute } from '@/lib/api/adminRoute';
import { getOrderDetail, setRead } from '@/lib/orders/admin';

export default adminRoute('Orders', {
  async PATCH(req, res) {
    await setRead(req.query.id, req.body?.isRead);
    return res.status(200).json(await getOrderDetail(req.query.id));
  },
});
