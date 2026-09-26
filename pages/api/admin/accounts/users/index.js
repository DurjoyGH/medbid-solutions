import dbConnect from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import Role from "@/models/Role";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import { sendAdminInvitationEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.method === "GET") {
      const users = await AdminUser.find({}).populate("role").lean();
      return res.status(200).json(users.map(u => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role ? u.role._id.toString() : null,
        roleObj: u.role,
        status: u.isActive ? 'Active' : 'Locked',
        lastLogin: u.lastLogin,
        createdAt: u.createdAt
      })));
    }

    if (req.method === "POST") {
      const { name, email, role } = req.body;
      
      const existing = await AdminUser.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: "An account with this email already exists." });
      }

      const tempPassword = Math.random().toString(36).slice(-10);
      
      const user = await AdminUser.create({
        name, email, role, password: tempPassword, isActive: true
      });

      const populatedUser = await AdminUser.findById(user._id).populate("role");

      // Send email
      if (populatedUser.role) {
        await sendAdminInvitationEmail(email, tempPassword, populatedUser.role.name, name);
      }

      return res.status(201).json({
        id: populatedUser._id.toString(),
        name: populatedUser.name,
        email: populatedUser.email,
        role: populatedUser.role ? populatedUser.role._id.toString() : null,
        roleObj: populatedUser.role,
        status: populatedUser.isActive ? 'Active' : 'Locked',
        lastLogin: populatedUser.lastLogin,
        createdAt: populatedUser.createdAt
      });
    }
  } catch (err) {
    console.error("Users API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
