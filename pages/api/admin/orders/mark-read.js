import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  
  const session = await requireAdmin(req, res, 'Orders');
  if (!session) return;

  await dbConnect();
  try {
    await Order.updateMany({ isRead: { $ne: true } }, { isRead: true });
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
