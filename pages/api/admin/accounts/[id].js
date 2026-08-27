import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session || session.user.role !== "admin" || session.user.subRole !== "super_admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { id } = req.query;

  if (req.method === "PUT") {
    const { name, email, subRole, status, password } = req.body;
    try {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ message: "Account not found" });

      user.name = name || user.name;
      user.email = email || user.email;
      user.subRole = subRole || user.subRole;
      user.status = status || user.status;
      user.approved = user.status === "Active";

      if (password) {
        user.password = password;
      }

      await user.save();

      return res.status(200).json({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        subRole: user.subRole,
        status: user.status || "Active",
        lastLogin: user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never",
      });
    } catch (error) {
      return res.status(500).json({ message: "Error updating account" });
    }
  }

  if (req.method === "DELETE") {
    try {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ message: "Account not found" });

      if (user.subRole === "super_admin") {
        const superAdmins = await User.countDocuments({ role: "admin", subRole: "super_admin" });
        if (superAdmins <= 1) {
          return res.status(400).json({ message: "Cannot delete the only super admin account" });
        }
      }

      await User.findByIdAndDelete(id);
      return res.status(200).json({ message: "Account deleted" });
    } catch (error) {
      return res.status(500).json({ message: "Error deleting account" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
