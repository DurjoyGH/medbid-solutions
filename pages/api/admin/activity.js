import dbConnect from "@/lib/dbConnect";
import LoginActivity from "@/models/LoginActivity";
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  await dbConnect();
  const session = await requireAdmin(req, res);
  if (!session) return;

  if (req.method === "GET") {
    try {
      const { startDate, endDate } = req.query;
      const query = { user: session.user.id };

      if (startDate && endDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt = { $gte: start, $lte: end };
      }

      const activities = await LoginActivity.find(query)
        .sort({ createdAt: -1 })
        .limit(100);
      return res.status(200).json(activities);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch activities" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
