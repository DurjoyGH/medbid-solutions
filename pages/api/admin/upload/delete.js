//pages/api/admin/upload/delete.js

import dbConnect from "@/lib/dbConnect";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end();
  }

  const { imageUrl } = req.body;
  if (!imageUrl) return res.status(400).json({ error: "imageUrl is required." });

  try {
    await deleteFromCloudinary(imageUrl);
    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}