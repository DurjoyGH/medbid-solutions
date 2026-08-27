//api/admin/orders/[id]/create-parcel.js

import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Collection from "@/models/Collection";
import { pathaoFetch } from "@/lib/pathao";
import { sendOrderStatusUpdateEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== "admin") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  await dbConnect();
  const { id } = req.query; // orderId, e.g. "ORD-123456789"

  try {
    const order = await Order.findOne({ orderId: id });
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (order.pathao?.consignment_id) {
      return res.status(400).json({ error: "Parcel already created for this order" });
    }

    const { fullName, phone, address, cityId, zoneId, areaId } = order.shippingAddress;

    const data = await pathaoFetch("/aladdin/api/v1/orders", {
      method: "POST",
      body: JSON.stringify({
        store_id: Number(process.env.PATHAO_STORE_ID),
        merchant_order_id: order.orderId,
        sender_name: "64/4 Ateliers",
        sender_phone: "01570237565",
        recipient_name: fullName,
        recipient_phone: phone,
        recipient_address: address,
        recipient_city: cityId,
        recipient_zone: zoneId,
        recipient_area: areaId || 0,
        delivery_type: 48,
        item_type: 2,
        item_quantity: order.items.length,
        item_weight: 0.5,
        amount_to_collect: order.paymentMethod === "Cash on Delivery" ? order.total : 0,
        item_description: order.items.map((i) => i.name).join(", "),
      }),
    });

    order.pathao = {
      consignment_id: data.data.consignment_id,
      delivery_fee: data.data.delivery_fee,
      order_status: data.data.order_status,
    };
    order.status = "Shipped";
    await order.save();
    
    try {
      const populatedOrder = await Order.findById(order._id)
        .populate('user')
        .populate({
          path: 'items.product',
          populate: [
            { path: 'category', select: 'name' },
            { path: 'collection', select: 'name' }
          ]
        });
        
      const user = populatedOrder.user;
      if (user && user.email && user.notifications?.orderUpdates !== false) {
        await sendOrderStatusUpdateEmail(user.email, populatedOrder);
      }
    } catch (emailError) {
      console.error("Failed to send order status update email for Pathao:", emailError);
    }

    return res.status(200).json({ success: true, order });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}