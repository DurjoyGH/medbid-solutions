//pages/api/admin/orders/[id]/index.js

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Collection from "@/models/Collection";
import { sendOrderStatusUpdateEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== "admin") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  await dbConnect();
  const { id } = req.query; // orderId

  if (req.method === "GET") {
    const order = await Order.findOne({ orderId: id });
    if (!order) return res.status(404).json({ error: "Order not found" });
    return res.status(200).json(order);
  }

  if (req.method === "PATCH") {
    const { status } = req.body;
    const oldOrder = await Order.findOne({ orderId: id });
    if (!oldOrder) return res.status(404).json({ error: "Order not found" });

    let newInventoryRestored = oldOrder.inventoryRestored;
    const shouldRestore = (status === 'Cancelled' || status === 'Returned') && !oldOrder.inventoryRestored;
    const shouldDeduct = (status !== 'Cancelled' && status !== 'Returned') && oldOrder.inventoryRestored;

    if (shouldRestore || shouldDeduct) {
      for (const item of oldOrder.items) {
        if (!item.product) continue;
        const product = await Product.findById(item.product);
        if (product) {
          const sizeObj = product.sizes.find(s => s.size === item.size);
          if (sizeObj) {
            sizeObj.quantity += shouldRestore ? item.quantity : -item.quantity;
            if (sizeObj.quantity < 0) sizeObj.quantity = 0;
          } else if (shouldRestore) {
            product.sizes.push({ size: item.size, quantity: item.quantity });
          }
          await product.save();
        }
      }
      newInventoryRestored = shouldRestore;
    }

    const order = await Order.findOneAndUpdate({ orderId: id }, { status, inventoryRestored: newInventoryRestored }, { new: true })
      .populate('user')
      .populate({
        path: 'items.product',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'collection', select: 'name' }
        ]
      });
    if (!order) return res.status(404).json({ error: "Order not found" });
    
    try {
      const user = order.user;
      if (user && user.email && user.notifications?.orderUpdates !== false) {
        await sendOrderStatusUpdateEmail(user.email, order);
      }
    } catch (emailError) {
      console.error("Failed to send order status update email:", emailError);
    }
    
    return res.status(200).json(order);
  }

  return res.status(405).json({ error: "Method not allowed" });
}