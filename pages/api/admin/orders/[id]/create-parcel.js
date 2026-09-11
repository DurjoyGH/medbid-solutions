//api/admin/orders/[id]/create-parcel.js

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { pathaoFetch } from "@/lib/pathao";
import { sendOrderStatusUpdateEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== "admin") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  await dbConnect();
  const { id } = req.query; // orderId

  if (req.method === "POST") {
    const { store_id, recipient_city, recipient_zone, recipient_area, weight, item_quantity, amount_to_collect } = req.body;
    
    const order = await Order.findOne({ orderId: id }).populate('user');
    if (!order) return res.status(404).json({ error: "Order not found" });

    const payload = {
      store_id,
      merchant_order_id: order.orderId,
      sender_name: "64 by 4 Ateliers",
      sender_phone: "01726002931", // Update with your actual merchant phone
      recipient_name: order.shippingAddress.fullName,
      recipient_phone: order.shippingAddress.phone,
      recipient_address: order.shippingAddress.address,
      recipient_city,
      recipient_zone,
      recipient_area,
      delivery_type: 48,
      item_type: 2,
      special_instruction: "Fragile items. Handle with care.",
      item_quantity,
      item_weight: weight,
      amount_to_collect: amount_to_collect,
      item_description: order.items.map(item => `${item.quantity}x ${item.name} (${item.size}, ${item.color})`).join(', ')
    };

    const data = await pathaoFetch('/aladdin/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (data.type === 'error' || data.code !== 200) {
      console.error("Pathao create order failed:", data);
      return res.status(400).json({ error: data.message || "Failed to create parcel on Pathao." });
    }

    const pathaoOrderId = data.data.consignment_id;
    const pathaoTrackingStatus = data.data.order_status;

    // Optional: deduct inventory if moving from a non-deducting state
    let newInventoryRestored = order.inventoryRestored;
    if (order.status === 'Cancelled' || order.status === 'Returned' || order.status === 'Processing') {
      if (order.inventoryRestored) {
        for (const item of order.items) {
          if (!item.product) continue;
          const product = await Product.findById(item.product);
          if (product) {
            const sizeObj = product.sizes.find(s => s.size === item.size);
            if (sizeObj) {
              sizeObj.quantity -= item.quantity;
              if (sizeObj.quantity < 0) sizeObj.quantity = 0;
            }
            await product.save();
          }
        }
        newInventoryRestored = false;
      }
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { orderId: id },
      { 
        status: "Shipped",
        pathaoOrderId,
        pathaoTrackingStatus,
        inventoryRestored: newInventoryRestored
      },
      { new: true }
    )
    .populate('user')
    .populate({
      path: 'items.product',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'rootCategory', select: 'name' }
      ]
    });

    // Send email to customer
    try {
      if (updatedOrder.user && updatedOrder.user.email && updatedOrder.user.notifications?.orderUpdates !== false) {
        await sendOrderStatusUpdateEmail(updatedOrder.user.email, updatedOrder);
      }
    } catch (err) {
      console.error("Failed to send Shipped email:", err);
    }

    return res.status(200).json({ message: "Parcel created successfully.", order: updatedOrder });
  }

  return res.status(405).json({ error: "Method not allowed" });
}