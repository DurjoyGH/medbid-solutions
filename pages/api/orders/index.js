//pages/api/orders/index.js

import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import User from "@/models/User";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Collection from "@/models/Collection";
import { sendOrderConfirmationEmail, sendAdminNewOrderAlert } from "@/lib/email/emails";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  await dbConnect();
  const userId = session.user.id;

  if (req.method === "GET") {
    try {
      const orders = await Order.find({ user: userId })
        .populate({
          path: 'items.product',
          populate: [
            { path: 'category', select: 'name' },
            { path: 'collection', select: 'name' }
          ]
        })
        .sort({ createdAt: -1 });
      return res.status(200).json(orders);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { items, shippingAddress, paymentMethod, total, subtotal, discountAmount, couponCode, shippingFee } = req.body;
      const orderId = 'ORD-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);
      
      const mappedItems = items.map(item => ({
        product: item.productId,
        name: item.name,
        slug: item.slug,
        image: item.image,
        quantity: item.quantity,
        price: item.price,
        salePrice: item.salePrice,
        color: item.color,
        size: item.size,
      }));

      const newOrder = await Order.create({
        orderId,
        user: userId,
        items: mappedItems,
        subtotal,
        discountAmount,
        couponCode,
        shippingFee,
        total,
        status: "Processing",
        shippingAddress,
        paymentMethod: paymentMethod || "Cash on Delivery",
      });

      // Decrease inventory
      for (const item of mappedItems) {
        if (item.product && item.size) {
          await Product.updateOne(
            { _id: item.product, "sizes.size": item.size },
            { $inc: { "sizes.$.quantity": -item.quantity } }
          );
        }
      }

      await Cart.findOneAndDelete({ user: userId });

      try {
        const user = await User.findById(userId);
        if (user && user.email && user.notifications?.orderUpdates !== false) {
          const populatedOrder = await Order.findById(newOrder._id).populate({
            path: 'items.product',
            populate: [
              { path: 'category', select: 'name' },
              { path: 'collection', select: 'name' }
            ]
          });
          await sendOrderConfirmationEmail(user.email, populatedOrder);
        }
      } catch (emailError) {
        console.error("Failed to send order confirmation email:", emailError);
      }

      try {
        await sendAdminNewOrderAlert(newOrder);
      } catch (adminAlertError) {
        console.error("Failed to send admin order alert:", adminAlertError);
      }

      return res.status(201).json(newOrder);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
