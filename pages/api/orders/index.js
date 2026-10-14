// pages/api/orders/index.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession } from '@/lib/auth/rbac';
import { placeOrder, CheckoutError } from '@/lib/services/checkoutService';
import { serializeOrder } from '@/lib/services/orderService';

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === 'GET') {
    const session = await getAuthSession(req, res);
    if (!session || session.user.accountType !== 'customer') return res.status(401).json({ error: 'Unauthorized' });
    const orders = await Order.find({ user: session.user.id })
      .populate('items.product', 'slug images')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json(orders.map(serializeOrder));
  }

  if (req.method === 'POST') {
    const session = await getAuthSession(req, res);
    const isGuest = !session || session.user.accountType !== 'customer';

    try {
      const order = await placeOrder({
        userId: isGuest ? null : session.user.id,
        userEmail: isGuest ? null : session.user.email,
        isGuest,
        guestInfo: req.body.guestInfo,
        items: req.body.items, // used for guest checkout only — registered checkout reads the real server Cart
        shippingAddress: req.body.shippingAddress,
        billingAddress: req.body.billingAddress,
        paymentMethod: req.body.paymentMethod,
        shippingMethod: req.body.shippingMethod,
        couponCode: req.body.couponCode,
        note: req.body.note,
        altPhone: req.body.altPhone,
        whatsapp: req.body.whatsapp,
        email: req.body.email,
      });
      return res.status(201).json({ orderId: order.orderId, grandTotal: order.grandTotal });
    } catch (err) {
      if (err instanceof CheckoutError) return res.status(err.statusCode).json({ error: err.message });
      console.error('Order placement failed:', err);
      return res.status(500).json({ error: 'Failed to place order. Please try again.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
