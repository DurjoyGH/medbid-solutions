// pages/api/orders/[id]/index.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { requireCustomer } from '@/lib/auth/rbac';
import { serializeOrder, ORDER_PRODUCT_POPULATE } from '@/lib/services/orderService';
import { HttpError } from '@/lib/api/adminRoute';
import { moveOrder } from '@/lib/orders/admin';
import { sendOrderCancellationEmail } from '@/lib/email/emails';
import { alertOrderCancelled } from '@/lib/notifications/adminAlerts';
import { getSettings } from '@/lib/settings/server';
import { CUSTOMER_CANCELLABLE_STATUSES } from '@/lib/orders/status';
import { escapeRegex } from '@/utils/escapeRegex';

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;
  await dbConnect();

  const { id } = req.query;
  const order = await Order.findOne({
    orderId: new RegExp(`^${escapeRegex(id)}$`, 'i'),
    user: session.user.id,
  }).populate(ORDER_PRODUCT_POPULATE);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  if (req.method === 'GET') return res.status(200).json(serializeOrder(order));

  if (req.method === 'PATCH') {
    const { status } = req.body || {};
    // Capital letters do not matter: "Cancelled" and "cancelled" mean the same.
    if (typeof status !== 'string' || status.toLowerCase() !== 'cancelled') return res.status(400).json({ error: 'Customers can only cancel an order.' });

    if (!CUSTOMER_CANCELLABLE_STATUSES.includes(order.status)) {
      return res.status(400).json({ error: `This order can no longer be cancelled — it is already ${order.status}.` });
    }

    const windowHours = (await getSettings()).ordersShipping.cancellationWindowHours;
    const orderAgeMs = Date.now() - new Date(order.placedAt).getTime();
    if (orderAgeMs > windowHours * 60 * 60 * 1000) {
      return res.status(400).json({ error: `This order can no longer be cancelled — the ${windowHours}-hour cancellation window has passed. Please use the returns process instead once it's delivered.` });
    }

    // The same safe move staff use: stock back on the shelf, and not twice if
    // someone else changed the order at the same moment.
    try {
      await moveOrder(order, { status: 'cancelled', note: 'Cancelled by customer within the cancellation window', changedBy: 'Customer' });
    } catch (err) {
      if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
      throw err;
    }
    const cancelled = await Order.findById(order._id).populate(ORDER_PRODUCT_POPULATE);

    try { await sendOrderCancellationEmail(session.user.email, cancelled); } catch (err) { console.error('Cancellation email failed:', err); }
    await alertOrderCancelled(cancelled, 'the customer');

    return res.status(200).json(serializeOrder(cancelled));
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
