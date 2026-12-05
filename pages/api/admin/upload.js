//pages/api/admin/upload.js

import formidable from "formidable";
import fs from "fs";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/auth/rbac";

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end();
  }

  // Staff only. Customers upload their photo through /api/users/avatar.
  if (!(await requireAdmin(req, res, ['Products', 'Brands', 'Homepage & Banners', 'Blog', 'Policies & FAQs']))) return;

  const form = formidable({
    multiples: true,
    maxFileSize: 8 * 1024 * 1024,
    // No SVG: an SVG file can carry script, as the customer photo upload also refuses.
    filter: ({ mimetype }) => Boolean(mimetype?.startsWith("image/") && !mimetype.includes("svg")),
  });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: "Upload failed." });

    const folderField = fields.folder;
    const requested = String([folderField].flat()[0] || "");
    const folderName = /^[a-z-]{1,30}$/.test(requested) ? requested : "products";

    const uploaded = Array.isArray(files.images) ? files.images : [files.images].filter(Boolean);
    if (uploaded.length === 0) return res.status(400).json({ error: "No images received." });

    try {
      const urls = await Promise.all(
        uploaded.map(async (file) => {
          const buffer = fs.readFileSync(file.filepath);
          const url = await uploadToCloudinary(buffer, folderName);
          fs.unlink(file.filepath, () => {}); // clean up formidable's temp file
          return url;
        })
      );
      return res.status(200).json({ urls });
    } catch (e) {
      console.error("Cloudinary upload failed:", e);
      return res.status(500).json({ error: "The image upload failed. Please try again." });
    }
  });
}