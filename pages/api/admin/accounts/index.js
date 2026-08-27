import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { sendAdminInvitationEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session || session.user.role !== "admin" || session.user.subRole !== "super_admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  if (req.method === "GET") {
    try {
      const accounts = await User.find({ role: "admin" }).select("-password");

      const formattedAccounts = accounts.map((a) => ({
        id: a._id.toString(),
        name: a.name,
        email: a.email,
        subRole: a.subRole || "super_admin",
        status: a.status || (a.approved !== false ? "Active" : "Inactive"),
        lastLogin: a.lastLogin ? new Date(a.lastLogin).toLocaleDateString() : "Never",
      }));

      return res.status(200).json(formattedAccounts);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching accounts" });
    }
  }

  if (req.method === "POST") {
    const { name, email, subRole, status, password } = req.body;

    if (!name || !email || !subRole) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      const rawPassword = password || (Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase());
      
      const newUser = new User({
        name,
        email,
        password: rawPassword,
        role: "admin",
        subRole,
        status,
        approved: status === "Active",
        isVerified: true,
      });

      await newUser.save();

      try {
        await sendAdminInvitationEmail(email, rawPassword, subRole, name);
      } catch (err) {
        console.error("Failed to send admin invitation email", err);
      }

      return res.status(201).json({
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        subRole: newUser.subRole,
        status: newUser.status || "Active",
        lastLogin: "Never",
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Error creating account" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
