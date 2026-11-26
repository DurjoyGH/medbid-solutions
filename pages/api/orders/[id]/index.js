// pages/api/orders/[id]/index.js
import dbConnect from '@/lib/mongodb';
import { ORDER_TRANSITIONS } from '@/models/Order';
import Order from '@/models/Order';
import { getAuthSession } from '@/lib/auth/rbac';
import { serializeOrder, restoreOrderStock, ORDER_PRODUCT_POPULATE } from '@/lib/services/orderService';
import { sendOrderCancellationEmail } from '@/lib/email/emails';

// FR-010 — Step 4 (Settings-wiring) should read this from
// Settings.ordersShipping.cancellationWindowHours instead of a constant.
const CANCELLATION_WINDOW_MS = 12 * 60 * 60 * 1000;

export default async function handler(req, res) {
  const session = await getAuthSession(req, res);
  if (!session || session.user.accountType !== 'customer') return res.status(401).json({ error: 'Unauthorized' });
  await dbConnect();

  const { id } = req.query;
  const order = await Order.findOne({
    orderId: new RegExp(`^${id}$`, 'i'),
    user: session.user.id,
  }).populate(ORDER_PRODUCT_POPULATE);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  if (req.method === 'GET') return res.status(200).json(serializeOrder(order));

  if (req.method === 'PATCH') {
    const { status } = req.body;
    if (status !== 'cancelled') return res.status(400).json({ error: 'Customers can only cancel an order.' });

    const allowed = ORDER_TRANSITIONS[order.status] || [];
    if (!allowed.includes('cancelled')) {
      return res.status(400).json({ error: `This order can no longer be cancelled — it is already ${order.status}.` });
    }

    const orderAgeMs = Date.now() - new Date(order.placedAt).getTime();
    if (orderAgeMs > CANCELLATION_WINDOW_MS) {
      return res.status(400).json({ error: "This order can no longer be cancelled — the 12-hour cancellation window has passed. Please use the returns process instead once it's delivered." });
    }

    await restoreOrderStock(order);

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.statusHistory.push({ status: 'cancelled', changedBy: 'Customer', note: 'Cancelled within 12-hour window', at: new Date() });
    await order.save();

    try { await sendOrderCancellationEmail(session.user.email, order); } catch (err) { console.error('Cancellation email failed:', err); }

    return res.status(200).json(serializeOrder(order));
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
