import dbConnect from "@/lib/mongodb";
import AdminUser from "@/models/AdminUser";
import Role from "@/models/Role";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "PUT" && req.method !== "DELETE") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.query;

    if (req.method === "PUT") {
      const { name, email, role, status } = req.body;
      const updateData = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      if (role) updateData.role = role;
      if (status) updateData.isActive = status === 'Active';

      const user = await AdminUser.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      ).populate("role");
      
      if (!user) return res.status(404).json({ message: "Account not found." });

      return res.status(200).json({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role ? user.role._id.toString() : null,
        roleObj: user.role,
        status: user.isActive ? 'Active' : 'Locked',
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      });
    }

    if (req.method === "DELETE") {
      const user = await AdminUser.findById(id).populate("role");
      if (!user) return res.status(404).json({ message: "Account not found." });

      if (user.role && user.role.slug === 'super_admin') {
        const superAdminsCount = await AdminUser.countDocuments({ role: user.role._id });
        if (superAdminsCount <= 1) {
          return res.status(400).json({ message: "Cannot remove the last Super Admin account." });
        }
      }

      if (id === session.user.id) {
        return res.status(400).json({ message: "You cannot delete your own account." });
      }

      await AdminUser.findByIdAndDelete(id);
      return res.status(200).json({ message: "Account deleted successfully." });
    }
  } catch (err) {
    console.error("User API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
