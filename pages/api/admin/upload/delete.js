//pages/api/admin/upload/delete.js

import dbConnect from "@/lib/dbConnect";
import { deleteUnusedImages } from "@/lib/media/deleteUnusedImages";
import { requireAdmin } from "@/lib/auth/rbac";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end();
  }

  if (!(await requireAdmin(req, res, ['Products', 'Brands', 'Homepage & Banners', 'Blog']))) return;

  const { imageUrl } = req.body;
  if (!imageUrl) return res.status(400).json({ error: "imageUrl is required." });

  try {
    await dbConnect();
    const deleted = await deleteUnusedImages([imageUrl]);
    return res.status(200).json({ success: true, deleted: deleted.length });
  } catch (e) {
    console.error("Image delete failed:", e);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}