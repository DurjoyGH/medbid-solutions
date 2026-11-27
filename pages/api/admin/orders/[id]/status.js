// pages/api/admin/orders/[id]/status.js
import dbConnect from '@/lib/mongodb';
import Order, { ORDER_TRANSITIONS } from '@/models/Order';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { restoreOrderStock, serializeOrder } from '@/lib/services/orderService';
import { notifyOrderStatus } from '@/lib/notifications/orderStatus';
import { alertOrderCancelled } from '@/lib/notifications/adminAlerts';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' });
  const session = await requireAdmin(req, res, 'Orders');
  if (!session) return;
  await dbConnect();

  const { id } = req.query;
  const { status, note, isOverride } = req.body;
  const order = await Order.findOne({ orderId: id });
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const allowed = ORDER_TRANSITIONS[order.status] || [];
  if (!isOverride && !allowed.includes(status)) {
    return res.status(400).json({ error: `Cannot move from "${order.status}" to "${status}". Allowed: ${allowed.join(', ') || 'none — terminal status'}.` });
  }
  if (isOverride && !note?.trim()) {
    return res.status(400).json({ error: 'A reason is required for a manual override.' });
  }

  const previousStatus = order.status;
  if (status === 'cancelled' || status === 'returned') {
    await restoreOrderStock(order);
  }

  order.status = status;
  order.statusHistory.push({
    status, changedBy: `Admin (${session.user.name})`, note: note || `Status changed from ${previousStatus} to ${status}`,
    isOverride: !!isOverride, at: new Date(),
  });
  await order.save();

  await AuditLog.create({
    adminUser: session.user.id, action: 'order.status_changed', targetEntity: 'Order', targetId: order.orderId,
    previousValue: { status: previousStatus }, newValue: { status },
  });

  const emailSent = previousStatus !== order.status && (await notifyOrderStatus(order));
  if (previousStatus !== order.status && ['cancelled', 'returned'].includes(order.status)) {
    await alertOrderCancelled(order, session.user.name);
  }

  return res.status(200).json({ ...serializeOrder(order), emailSent });
}
