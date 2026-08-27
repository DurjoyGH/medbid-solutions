// pages/api/orders/[id]/track.js
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { pathaoFetch } from "@/lib/pathao";

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  const order = await Order.findOne({ orderId: id });
  if (!order?.pathao?.consignment_id) {
    return res.status(404).json({ error: "No parcel found for this order" });
  }

  try {
    const data = await pathaoFetch(
      `/aladdin/api/v1/orders/${order.pathao.consignment_id}/info`
    );
    order.pathao.order_status = data.data.order_status;
    await order.save();
    return res.status(200).json(data.data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}