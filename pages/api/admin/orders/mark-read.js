// Marks every order as read.
import Order from '@/models/Order';
import { adminRoute } from '@/lib/api/adminRoute';

export default adminRoute('Orders', {
  async POST(req, res) {
    const { modifiedCount } = await Order.updateMany({ isRead: { $ne: true } }, { $set: { isRead: true } });
    return res.status(200).json({ success: true, marked: modifiedCount });
  },
});
