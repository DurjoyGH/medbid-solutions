// lib/orders/admin.js — the admin's work on orders: finding them, and changing them
// safely (status, stock, payment, tracking). Each change is checked against the
// order as it is now, so two people acting at once cannot both succeed.
import mongoose from 'mongoose';
import Order from '@/models/Order';
import '@/models/User'; // registered for the populate below
import { HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { ORDER_PRODUCT_POPULATE, reopenOrderStock, restoreOrderStock, serializeOrder } from '@/lib/services/orderService';
import { notifyOrderStatus } from '@/lib/notifications/orderStatus';
import { alertOrderCancelled } from '@/lib/notifications/adminAlerts';
import { ORDER_STATUSES, ORDER_TRANSITIONS, STOCK_RELEASING_STATUSES } from '@/lib/orders/status';
import { endOfDay, isDay, startOfDay } from '@/utils/dhakaDay';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

const money = (value) => Number(String(value ?? 0)) || 0;
const text = (value, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// ─── Finding orders ──────────────────────────────────────────────────────────

function searchClauses(term) {
  const pattern = new RegExp(escapeRegex(term), 'i');
  const clauses = [
    { orderId: pattern }, { guestName: pattern }, { 'shippingAddressSnapshot.fullName': pattern },
    { guestEmail: pattern }, { customerEmail: pattern }, { trackingReference: pattern },
  ];
  // A phone number is found however it was typed: 017 12-34… or 01712….
  const digits = term.replace(/\D/g, '');
  const phone = /^[\d\s+()-]+$/.test(term) && digits.length >= 3 ? new RegExp(digits.split('').join('[-\\s]*')) : pattern;
  return [...clauses, { guestPhone: phone }, { 'shippingAddressSnapshot.phone': phone }, { altPhone: phone }];
}

/** The filters from the query string. `skip` leaves one out (to count it). */
function buildMatch({ search, status, payment, from, to }, skip = '') {
  const match = {};
  if (skip !== 'status' && status) match.status = status;
  if (payment) match.paymentMethod = payment;
  if (from || to) {
    match.placedAt = {};
    if (from) match.placedAt.$gte = startOfDay(`${from}T12:00:00+06:00`);
    if (to) match.placedAt.$lte = endOfDay(`${to}T12:00:00+06:00`);
  }
  if (search) match.$or = searchClauses(search);
  return match;
}

const ROW_FIELDS = 'orderId placedAt createdAt status paymentMethod paymentStatus grandTotal isRead couponCode trackingReference pathao.consignmentId guestName guestPhone shippingAddressSnapshot.fullName shippingAddressSnapshot.phone items.productNameSnapshot items.quantity';

const toRow = (order) => ({
  orderId: order.orderId,
  date: order.placedAt || order.createdAt,
  customer: { name: order.shippingAddressSnapshot?.fullName || order.guestName || 'Customer', phone: order.shippingAddressSnapshot?.phone || order.guestPhone || '' },
  firstItem: order.items?.[0]?.productNameSnapshot || '',
  itemCount: order.items?.length || 0,
  quantity: (order.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0),
  paymentMethod: order.paymentMethod || '',
  paymentStatus: order.paymentStatus || null,
  total: money(order.grandTotal),
  status: order.status,
  isRead: Boolean(order.isRead),
});

/** One page of orders, with how many there are in each status. */
export async function listOrders(query) {
  const filters = {
    search: text(query.search, 100),
    status: ORDER_STATUSES.includes(query.status) ? query.status : '',
    payment: text(query.payment, 60),
    from: isDay(query.from) ? query.from : '',
    to: isDay(query.to) ? query.to : '',
  };
  if (typeof query.status === 'string' && query.status && !filters.status) throw new HttpError(400, 'Unknown status.');
  if ((query.from && !filters.from) || (query.to && !filters.to)) throw new HttpError(400, 'Invalid date.');
  const oldestFirst = query.sort === 'oldest';

  const [total, grouped, methods, unread] = await Promise.all([
    Order.countDocuments(buildMatch(filters)),
    Order.aggregate([{ $match: buildMatch(filters, 'status') }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    Order.distinct('paymentMethod'),
    Order.countDocuments({ isRead: { $ne: true } }),
  ]);
  const window = pageWindow(query, total);
  const direction = oldestFirst ? 1 : -1;

  const orders = await Order.find(buildMatch(filters))
    .select(ROW_FIELDS)
    .sort({ placedAt: direction, _id: direction })
    .skip(window.start)
    .limit(window.pageSize)
    .lean();

  const counts = Object.fromEntries(grouped.map((g) => [g._id, g.n]));
  return {
    items: orders.map(toRow),
    total,
    page: window.page,
    pageSize: window.pageSize,
    totalPages: window.totalPages,
    counts,
    all: grouped.reduce((sum, g) => sum + g.n, 0),
    paymentMethods: methods.filter(Boolean).sort(),
    unread,
  };
}

export async function getOrderDetail(orderId) {
  const order = typeof orderId === 'string' && orderId.length <= 40
    ? await Order.findOne({ orderId }).populate(ORDER_PRODUCT_POPULATE).populate('user', 'name email').lean()
    : null;
  if (!order) throw new HttpError(404, 'Order not found.');
  return serializeOrder(order);
}

// ─── Changing an order ───────────────────────────────────────────────────────

async function findOrder(orderId) {
  const order = typeof orderId === 'string' && orderId.length <= 40 ? await Order.findOne({ orderId }) : null;
  if (!order) throw new HttpError(404, 'Order not found.');
  return order;
}

/**
 * Does the move itself, in one transaction: the status and its history, the goods
 * going back on (or off) the shelf, and the payment for Cash on Delivery. Fails
 * with 409 if the order changed since `order` was read. Used for staff and for the
 * customer's own cancellation, so both follow the same rules.
 */
export async function moveOrder(order, { status, note, isOverride = false, changedBy, actorId = null }) {
  const from = order.status;
  const releasing = STOCK_RELEASING_STATUSES.includes(status);
  const reopening = STOCK_RELEASING_STATUSES.includes(from) && !releasing;
  const entry = { status, changedBy, note: note || `Status changed from ${from} to ${status}`, isOverride, at: new Date() };

  const db = await mongoose.startSession();
  let updated;
  try {
    await db.withTransaction(async () => {
      // Fresh copies each time, because the transaction may be tried again.
      const work = { _id: order._id, items: order.items, inventoryRestored: order.inventoryRestored };
      const set = { status };
      if (status === 'cancelled') set.cancelledAt = new Date();
      // Cash is collected at the door.
      if (status === 'delivered' && order.paymentMethod === 'Cash on Delivery' && order.paymentStatus === 'due_on_delivery') set.paymentStatus = 'paid';

      if (releasing) await restoreOrderStock(work, { session: db });
      if (reopening) {
        const short = await reopenOrderStock(work, { session: db, actor: actorId });
        if (short.length) throw new HttpError(409, `Not enough stock to reopen this order: ${short.join(', ')}.`);
      }
      if (releasing || reopening) set.inventoryRestored = work.inventoryRestored;

      // Only if the order is still as it was read.
      updated = await Order.findOneAndUpdate({ _id: order._id, status: from }, { $set: set, $push: { statusHistory: entry } }, { new: true, session: db });
      if (!updated) throw new HttpError(409, 'This order was changed by someone else. Reload it and try again.');
    });
  } finally {
    await db.endSession();
  }
  return updated;
}

/** A staff member moves an order. Normal moves follow the flow; others need a reason. */
export async function changeOrderStatus(orderId, { status, note, override }, session) {
  if (typeof status !== 'string' || !ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');
  const reason = text(note, 300);
  const isOverride = override === true;

  const order = await findOrder(orderId);
  const from = order.status;
  if (from === status) throw new HttpError(400, `This order is already ${status.replace(/_/g, ' ')}.`);

  const allowed = ORDER_TRANSITIONS[from] || [];
  if (!isOverride && !allowed.includes(status)) {
    throw new HttpError(400, `Cannot move from "${from}" to "${status}". Allowed: ${allowed.join(', ') || 'none (final status)'}.`);
  }
  if (isOverride && !reason) throw new HttpError(400, 'A reason is required for a manual override.');

  const updated = await moveOrder(order, { status, note: reason, isOverride, changedBy: `Admin (${session.user.name})`, actorId: session.user.id });

  await recordAudit(session, 'order.status_changed', 'Order', order.orderId, { status: from }, { status, override: isOverride, reason: isOverride ? reason : undefined });
  const emailSent = await notifyOrderStatus(updated);
  if (status === 'cancelled' || status === 'returned') await alertOrderCancelled(updated, session.user.name);
  return { emailSent };
}

export async function confirmCashPayment(orderId, session) {
  const order = await findOrder(orderId);
  if (order.paymentMethod !== 'Cash on Delivery') throw new HttpError(400, 'Only Cash on Delivery payments are confirmed by hand.');
  if (order.paymentStatus !== 'due_on_delivery') throw new HttpError(400, 'This payment is not waiting for cash.');
  if (['cancelled', 'returned'].includes(order.status)) throw new HttpError(400, `The order is ${order.status}, so no cash is due.`);

  const entry = { status: order.status, changedBy: `Admin (${session.user.name})`, note: 'Cash payment received', at: new Date() };
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: 'due_on_delivery', status: order.status },
    { $set: { paymentStatus: 'paid' }, $push: { statusHistory: entry } },
    { new: true }
  );
  if (!updated) throw new HttpError(409, 'This order was changed by someone else. Reload it and try again.');
  await recordAudit(session, 'order.payment_confirmed', 'Order', order.orderId, { paymentStatus: 'due_on_delivery' }, { paymentStatus: 'paid' });
}

const TRACKING = /^[\w][\w .\-/#]{1,59}$/;

/** Sets (or clears, when empty) the courier's tracking reference. */
export async function setTrackingReference(orderId, value, session) {
  // Anything but text is refused (it must not clear the reference by accident),
  // and nothing is cut short: too long is an error.
  if (typeof value !== 'string') throw new HttpError(400, 'Enter the tracking reference as text.');
  const reference = value.trim();
  if (reference && !TRACKING.test(reference)) throw new HttpError(400, 'Use letters, digits and - . / # only, up to 60 characters.');

  const order = await findOrder(orderId);
  if (order.pathao?.consignmentId) throw new HttpError(400, 'This order is tracked through Pathao.');
  if (['cancelled', 'returned'].includes(order.status)) throw new HttpError(400, `The order is ${order.status}.`);
  if ((order.trackingReference || '') === reference) return reference;

  const entry = { status: order.status, changedBy: `Admin (${session.user.name})`, note: reference ? `Tracking reference set: ${reference}` : 'Tracking reference removed', at: new Date() };
  await Order.updateOne({ _id: order._id }, { $set: { trackingReference: reference || null }, $push: { statusHistory: entry } });
  await recordAudit(session, 'order.tracking_set', 'Order', order.orderId, { trackingReference: order.trackingReference || null }, { trackingReference: reference || null });
  return reference;
}

export async function setRead(orderId, isRead) {
  if (typeof isRead !== 'boolean') throw new HttpError(400, 'Send true or false.');
  const result = await Order.updateOne({ orderId: text(orderId, 40) }, { $set: { isRead } });
  if (!result.matchedCount) throw new HttpError(404, 'Order not found.');
}
