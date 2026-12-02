// pages/api/orders/index.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession, requireCustomer } from '@/lib/auth/rbac';
import { STAFF_SHOPPING_MESSAGE } from '@/constants/auth';
import { placeOrder, CheckoutError } from '@/lib/services/checkoutService';
import { serializeOrder, ORDER_PRODUCT_POPULATE } from '@/lib/services/orderService';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === 'GET') {
    const session = await requireCustomer(req, res);
    if (!session) return;
    const orders = await Order.find({ user: session.user.id })
      .populate(ORDER_PRODUCT_POPULATE)
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json(orders.map(serializeOrder));
  }

  if (req.method === 'POST') {
    const session = await getAuthSession(req, res);
    // Without this an admin's order would be saved as a guest's order.
    if (session?.user?.accountType === 'admin') return res.status(403).json({ error: STAFF_SHOPPING_MESSAGE });
    const isGuest = !session || session.user.accountType !== 'customer';

    // Each order holds stock and sends email, so they cannot be placed endlessly.
    const buyer = isGuest ? String(req.body?.guestInfo?.phone || '').replace(/\D/g, '').slice(-10) : session.user.id;
    if (!(await allowRequest(res, [['orderPerIp', clientIp(req)], ['orderPerBuyer', buyer]]))) return;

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
        couponCode: req.body.couponCode,
        note: req.body.note,
        altPhone: req.body.altPhone,
        whatsapp: req.body.whatsapp,
        email: req.body.email,
      });
      // For the confirmation screen. The order is already saved, so a failed
      // re-read must not be reported to the customer as a failed order.
      let summary = null;
      try {
        const saved = await Order.findById(order._id).populate(ORDER_PRODUCT_POPULATE).lean();
        summary = saved ? serializeOrder(saved) : null;
      } catch (err) {
        console.error('Order summary lookup failed:', err);
      }
      return res.status(201).json({ orderId: order.orderId, grandTotal: order.grandTotal, order: summary });
    } catch (err) {
      if (err instanceof CheckoutError) return res.status(err.statusCode).json({ error: err.message });
      console.error('Order placement failed:', err);
      return res.status(500).json({ error: 'Failed to place order. Please try again.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
