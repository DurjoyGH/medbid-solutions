import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  
  const session = await requireAdmin(req, res, 'Orders');
  if (!session) return;

  await dbConnect();
  try {
    const count = await Order.countDocuments({ isRead: { $ne: true } });
    return res.status(200).json({ count });
  } catch (error) {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
