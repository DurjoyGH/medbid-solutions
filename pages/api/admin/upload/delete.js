//pages/api/admin/upload/delete.js

import dbConnect from "@/lib/dbConnect";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/auth/rbac";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end();
  }

  if (!(await requireAdmin(req, res))) return;

  const { imageUrl } = req.body;
  if (!imageUrl) return res.status(400).json({ error: "imageUrl is required." });

  try {
    await deleteFromCloudinary(imageUrl);
    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}