import dbConnect from "@/lib/dbConnect";
import LoginActivity from "@/models/LoginActivity";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session || session.user.role !== "admin") {
    return res.status(401).json({ error: "Unauthorized" });
  }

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
