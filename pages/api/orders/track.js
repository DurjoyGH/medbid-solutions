// pages/api/orders/track.js
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

// NOTE (FR-011): Public, guest-accessible order lookup by order number +
// phone number — no session required, unlike everything else under
// /api/orders. Matches against shippingAddress.phone, which already exists
// on every order today. Once guest checkout is fully persisted (see the
// NOTE in pages/checkout/index.js — Step 2/3 work), this same endpoint will
// correctly surface true guest orders too, with no changes needed here.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  await dbConnect();
  const { orderId, phone } = req.body;

  if (!orderId || !phone) {
    return res.status(400).json({ error: "Order number and phone number are required." });
  }

  const normalizedPhone = phone.trim().replace(/[-\s]/g, '');

  const order = await Order.findOne({
    orderId: orderId.trim(),
    'shippingAddress.phone': { $regex: normalizedPhone.slice(-10) + '$' },
  }).select('orderId status createdAt updatedAt total items shippingAddress.city pathao');

  if (!order) {
    return res.status(404).json({ error: "No order found matching that order number and phone number." });
  }

  return res.status(200).json(order);
}
