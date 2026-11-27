// pages/api/orders/[id]/track.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession, requireAdmin } from '@/lib/auth/rbac';
import { getPathaoOrderStatus } from '@/lib/services/pathaoService';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const session = await getAuthSession(req, res);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  await dbConnect();

  const { id } = req.query;
  const isAdmin = session.user.accountType === 'admin';
  if (isAdmin && !(await requireAdmin(req, res, 'Orders'))) return;
  const query = isAdmin ? { orderId: id } : { orderId: id, user: session.user.id };
  const order = await Order.findOne(query);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (!order.pathao?.consignmentId) return res.status(400).json({ error: 'This order has no courier consignment yet.' });

  try {
    const orderStatus = await getPathaoOrderStatus(order.pathao.consignmentId);
    order.pathao.orderStatus = orderStatus;
    await order.save();
    return res.status(200).json({ order_status: orderStatus });
  } catch (err) {
    console.error('Pathao status check failed:', err);
    return res.status(502).json({ error: 'Could not reach the courier service. Please try again shortly.' });
  }
}