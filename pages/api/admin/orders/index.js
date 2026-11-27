// pages/api/admin/orders/index.js
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { requireAdmin } from '@/lib/auth/rbac';
import { serializeOrder } from '@/lib/services/orderService';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  
  const session = await requireAdmin(req, res, 'Orders');
  if (!session) return;
  
  await dbConnect();

  try {
    const orders = await Order.find({})
      .populate('items.product', 'slug images')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();
      
    return res.status(200).json(orders.map(serializeOrder));
  } catch (error) {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}