// How many orders have not been opened yet (the number beside "Orders").
import Order from '@/models/Order';
import { adminRoute } from '@/lib/api/adminRoute';

export default adminRoute('Orders', {
  async GET(req, res) {
    return res.status(200).json({ count: await Order.countDocuments({ isRead: { $ne: true } }) });
  },
});
