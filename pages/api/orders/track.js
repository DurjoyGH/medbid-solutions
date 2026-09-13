// pages/api/orders/track.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { serializeOrder } from '@/lib/services/orderService';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  await dbConnect();

  const { orderId, phone } = req.body;
  if (!orderId || !phone) return res.status(400).json({ error: 'Order number and phone number are required.' });

  const last10 = phone.trim().replace(/[-\s]/g, '').slice(-10);

  const order = await Order.findOne({
    orderId: orderId.trim(),
    $or: [{ guestPhone: new RegExp(last10 + '$') }, { 'shippingAddressSnapshot.phone': new RegExp(last10 + '$') }],
  }).select('orderId status placedAt createdAt updatedAt grandTotal items shippingAddressSnapshot.city pathao');

  if (!order) return res.status(404).json({ error: 'No order found matching that order number and phone number.' });

  return res.status(200).json(serializeOrder(order));
}
