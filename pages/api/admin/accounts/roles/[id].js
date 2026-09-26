import dbConnect from "@/lib/mongodb";
import Role from "@/models/Role";
import AdminUser from "@/models/AdminUser";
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
      const { name, description, permissions } = req.body;
      const role = await Role.findByIdAndUpdate(
        id,
        { name, description, permissions },
        { new: true }
      );
      
      if (!role) return res.status(404).json({ message: "Role not found." });

      return res.status(200).json({
        id: role._id.toString(),
        name: role.name,
        slug: role.slug,
        description: role.description,
        permissions: role.permissions,
        isSystemRole: role.isSystemRole
      });
    }

    if (req.method === "DELETE") {
      const role = await Role.findById(id);
      if (!role) return res.status(404).json({ message: "Role not found." });
      if (role.isSystemRole) return res.status(400).json({ message: "System roles cannot be deleted." });

      const inUse = await AdminUser.exists({ role: id });
      if (inUse) return res.status(400).json({ message: "Reassign accounts using this role before deleting it." });

      await Role.findByIdAndDelete(id);
      return res.status(200).json({ message: "Role deleted successfully." });
    }
  } catch (err) {
    console.error("Role API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
