// pages/api/orders/track.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { serializeOrder, ORDER_PRODUCT_POPULATE } from '@/lib/services/orderService';
import { BD_PHONE_PATTERN } from '@/constants/checkout';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  await dbConnect();

  const { orderId, phone } = req.body || {};
  if (typeof orderId !== 'string' || !orderId.trim()) {
    return res.status(400).json({ error: 'Order number is required.' });
  }

  // A complete number is required: a partial one would match other people's orders.
  const digits = typeof phone === 'string' ? phone.replace(/[-\s]/g, '') : '';
  if (!BD_PHONE_PATTERN.test(digits)) {
    return res.status(400).json({ error: 'Enter the phone number used at checkout (e.g. 01XXXXXXXXX).' });
  }

  // Stops guessing order numbers for a known phone, and phones for a known order.
  const allowed = await allowRequest(res, [['trackPerIp', clientIp(req)], ['trackPerOrder', orderId.trim()], ['trackPerPhone', digits.slice(-10)]]);
  if (!allowed) return;

  // Last 10 digits, tolerating spaces or dashes in the stored number.
  const phoneRegex = new RegExp(digits.slice(-10).split('').join('[-\\s]*') + '$');

  const order = await Order.findOne({
    orderId: new RegExp(`^${escapeRegex(orderId.trim())}$`, 'i'),
    $or: [
      { guestPhone: phoneRegex },
      { 'shippingAddressSnapshot.phone': phoneRegex },
      { 'shippingAddressSnapshot.altPhone': phoneRegex },
      { 'shippingAddressSnapshot.whatsapp': phoneRegex },
      { altPhone: phoneRegex },
      { whatsapp: phoneRegex },
    ],
  })
    .populate(ORDER_PRODUCT_POPULATE)
    .lean();

  if (!order) {
    return res.status(404).json({ error: 'No order found matching that order number and phone number. Please check your details and try again.' });
  }

  return res.status(200).json(serializeOrder(order));
}
