import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  
  const session = await getServerSession(req, res, authOptions);
  if (!session || !["admin", "super_admin", "editor", "order_manager"].includes(session.user.role === 'admin' ? session.user.subRole : session.user.role)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  await dbConnect();
  try {
    const { id } = req.query;
    const { isRead } = req.body;
    const order = await Order.findOneAndUpdate(
      { orderId: id },
      { isRead: isRead },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: "Order not found" });
    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
