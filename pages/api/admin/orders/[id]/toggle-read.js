import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { requireAdmin } from '@/lib/auth/rbac';
import { serializeOrder } from '@/lib/services/orderService';

export default async function handler(req, res) {
  if (req.method !== "PATCH" && req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  
  const session = await requireAdmin(req, res, 'Orders');
  if (!session) return;

  await dbConnect();
  try {
    const { id } = req.query;
    const { isRead } = req.body;
    const order = await Order.findOneAndUpdate(
      { orderId: id },
      { isRead: isRead },
      { new: true }
    )
    .populate('items.product', 'slug images')
    .populate('user', 'name email');
    
    if (!order) return res.status(404).json({ error: "Order not found" });
    return res.status(200).json(serializeOrder(order));
  } catch (error) {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
