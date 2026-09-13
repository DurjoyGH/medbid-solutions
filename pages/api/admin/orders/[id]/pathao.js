// pages/api/admin/orders/[id]/pathao.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { createPathaoParcel } from '@/lib/services/pathaoService';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = await requireAdmin(req, res, 'Orders');
  if (!session) return;
  await dbConnect();

  const order = await Order.findOne({ orderId: req.query.id });
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.pathao?.consignmentId) return res.status(400).json({ error: 'This order already has a Pathao consignment.' });

  try {
    const { consignmentId, orderStatus } = await createPathaoParcel(order);
    order.pathao = { consignmentId, orderStatus };
    order.statusHistory.push({ status: order.status, changedBy: `Admin (${session.user.name})`, note: 'Sent to Pathao', at: new Date() });
    await order.save();

    await AuditLog.create({ adminUser: session.user.id, action: 'order.sent_to_pathao', targetEntity: 'Order', targetId: order.orderId, previousValue: null, newValue: { consignmentId } });

    return res.status(200).json({ consignment_id: consignmentId, order_status: orderStatus });
  } catch (err) {
    console.error('Pathao parcel creation failed:', err);
    return res.status(502).json({ error: 'Failed to create Pathao consignment.' });
  }
}
