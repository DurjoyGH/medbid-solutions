//pages/api/orders/[id]/index.js

import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { sendAdminRefundAlert, sendOrderCancellationEmail } from "@/lib/email/emails";

const CANCELLATION_WINDOW_MS = 12 * 60 * 60 * 1000; // FR-010: 12 hours

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  await dbConnect();
  const { id } = req.query;

  if (req.method === "GET") {
    try {
      const order = await Order.findOne({ orderId: id, user: session.user.id });
      if (!order) return res.status(404).json({ error: "Order not found" });

      return res.status(200).json(order);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "PATCH") {
    try {
      const { status } = req.body;
      if (status !== 'Cancelled') {
        return res.status(400).json({ error: "Invalid status update" });
      }

      const oldOrder = await Order.findOne({ orderId: id, user: session.user.id, status: 'Processing' });
      if (!oldOrder) return res.status(404).json({ error: "Order not found or cannot be cancelled" });

      // FR-010: "Customers can cancel an order within 12 hours of placing
      // it, provided the order has not yet been dispatched." The status
      // check above covers "not dispatched" (still Processing); this covers
      // the 12-hour window.
      const orderAgeMs = Date.now() - new Date(oldOrder.createdAt).getTime();
      if (orderAgeMs > CANCELLATION_WINDOW_MS) {
        return res.status(400).json({
          error: "This order can no longer be cancelled — the 12-hour cancellation window has passed. Please use the returns process instead once it's delivered.",
        });
      }

      if (!oldOrder.inventoryRestored) {
        for (const item of oldOrder.items) {
          if (!item.product) continue;
          const product = await Product.findById(item.product);
          if (product) {
            const sizeObj = product.sizes.find(s => s.size === item.size);
            if (sizeObj) {
              sizeObj.quantity += item.quantity;
            } else {
              product.sizes.push({ size: item.size, quantity: item.quantity });
            }
            await product.save();
          }
        }
      }

      const order = await Order.findOneAndUpdate(
        { _id: oldOrder._id },
        { status: 'Cancelled', isRead: false, inventoryRestored: true },
        { new: true }
      ).populate({
        path: 'items.product',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'collection', select: 'name' }
        ]
      });

      if (!order) return res.status(404).json({ error: "Order not found or cannot be cancelled" });

      try {
        await sendAdminRefundAlert(order);
      } catch (emailError) {
        console.error("Failed to send admin cancellation alert:", emailError);
      }

      try {
        if (session.user?.email) {
          await sendOrderCancellationEmail(session.user.email, order);
        }
      } catch (emailError) {
        console.error("Failed to send cancellation email to user:", emailError);
      }

      return res.status(200).json(order);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
