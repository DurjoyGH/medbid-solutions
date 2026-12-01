// One order in full.
import { adminRoute } from '@/lib/api/adminRoute';
import { getOrderDetail } from '@/lib/orders/admin';

export default adminRoute('Orders', {
  async GET(req, res) {
    return res.status(200).json(await getOrderDetail(req.query.id));
  },
});
