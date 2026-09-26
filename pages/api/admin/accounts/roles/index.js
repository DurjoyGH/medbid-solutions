import dbConnect from "@/lib/mongodb";
import Role from "@/models/Role";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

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
      const roles = await Role.find({}).lean();
      return res.status(200).json(roles.map(r => ({
        id: r._id.toString(),
        name: r.name,
        slug: r.slug,
        description: r.description,
        permissions: r.permissions,
        isSystemRole: r.isSystemRole
      })));
    }

    if (req.method === "POST") {
      const { name, description, permissions } = req.body;
      const slug = name.toLowerCase().replace(/\s+/g, '_');
      
      const existing = await Role.findOne({ slug });
      if (existing) {
        return res.status(409).json({ message: "A role with this name/slug already exists." });
      }

      const role = await Role.create({
        name, slug, description, permissions, isSystemRole: false
      });

      return res.status(201).json({
        id: role._id.toString(),
        name: role.name,
        slug: role.slug,
        description: role.description,
        permissions: role.permissions,
        isSystemRole: role.isSystemRole
      });
    }
  } catch (err) {
    console.error("Roles API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
