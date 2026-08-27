import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  await dbConnect();
  const userId = session.user.id;

  if (req.method === "GET") {
    try {
      const user = await User.findById(userId).select("-password");
      return res.status(200).json(user);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const { name, email, phone, image, notifications, adminNotifications } = req.body;
      const updateData = { name, email, phone };
      if (image !== undefined) updateData.image = image;
      if (notifications !== undefined) updateData.notifications = notifications;
      if (adminNotifications !== undefined) updateData.adminNotifications = adminNotifications;

      const user = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
      ).select("-password");
      return res.status(200).json(user);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
