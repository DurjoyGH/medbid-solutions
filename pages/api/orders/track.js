// pages/api/orders/track.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession } from '@/lib/auth/rbac';
import { serializeOrder } from '@/lib/services/orderService';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  await dbConnect();

  const { orderId, phone } = req.body || {};
  if (!orderId || !orderId.trim()) {
    return res.status(400).json({ error: 'Order number is required.' });
  }

  const cleanOrderId = orderId.trim();
  const session = await getAuthSession(req, res);

  // Search case-insensitively (e.g. 'ord-2' or 'ORD-2')
  const orderQuery = { orderId: new RegExp(`^${cleanOrderId}$`, 'i') };

  const cleanedPhone = phone ? phone.trim().replace(/[-\s]/g, '') : '';
  const last10 = cleanedPhone.length >= 10 ? cleanedPhone.slice(-10) : cleanedPhone;

  let order = null;

  // 1. If signed in, allow tracking their own orders by order ID directly (or with phone)
  if (session?.user?.id) {
    order = await Order.findOne({
      ...orderQuery,
      user: session.user.id,
    })
      .populate('items.product', 'name slug images')
      .lean();
  }

  // 2. If not found via user session, or if guest/signed out, verify with phone number
  if (!order) {
    if (!last10) {
      return res.status(400).json({ error: 'Phone number used at checkout is required to track this order.' });
    }

    const phoneRegex = new RegExp(last10 + '$');
    order = await Order.findOne({
      ...orderQuery,
      $or: [
        { guestPhone: phoneRegex },
        { 'shippingAddressSnapshot.phone': phoneRegex },
        { 'shippingAddressSnapshot.altPhone': phoneRegex },
        { 'shippingAddressSnapshot.whatsapp': phoneRegex },
        { altPhone: phoneRegex },
        { whatsapp: phoneRegex },
      ],
    })
      .populate('items.product', 'name slug images')
      .lean();
  }

  if (!order) {
    return res.status(404).json({ error: 'No order found matching that order number and phone number. Please check your details and try again.' });
  }

  return res.status(200).json(serializeOrder(order));
}
