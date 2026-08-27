// pages/api/admin/promote.js
// POST { email } — promote a user to admin role
// Only existing admins can call this endpoint.

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user?.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  await connectDB();
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  user.role     = "admin";
  user.approved = true;
  await user.save();

  return res.status(200).json({ success: true, message: `${email} is now an admin.` });
}