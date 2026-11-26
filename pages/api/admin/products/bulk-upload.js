//pages/api/admin/products/bulk-upload.js
import formidable from "formidable";
import fs from "fs";
import dbConnect from "@/lib/dbConnect";
import Product from "@/models/Product";
import { parse } from "csv-parse/sync";
import { requireAdmin } from "@/lib/auth/rbac";

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end();
  }

  if (!(await requireAdmin(req, res, "Bulk Import"))) return;

  await dbConnect();
  const form = formidable({ multiples: false });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: "Upload failed." });

    const category = Array.isArray(fields.category) ? fields.category[0] : fields.category;
    const collection = Array.isArray(fields.collection) ? fields.collection[0] : fields.collection;
    const file = Array.isArray(files.file) ? files.file[0] : files.file;

    if (!category) return res.status(400).json({ error: "Category is required." });
    if (!file) return res.status(400).json({ error: "CSV file is required." });

    let rows;
    try {
      const content = fs.readFileSync(file.filepath, "utf-8");
      rows = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    } catch (e) {
      return res.status(400).json({ error: "Could not read the CSV file. Check the format." });
    }

    const results = { successCount: 0, failCount: 0, errors: [] };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;

      if (!row.name || !row.sku || !row.price) {
        results.failCount++;
        results.errors.push({ row: rowNum, reason: "Missing name, sku, or price." });
        continue;
      }
      if (await Product.findOne({ sku: row.sku })) {
        results.failCount++;
        results.errors.push({ row: rowNum, reason: `SKU "${row.sku}" already exists.` });
        continue;
      }

      try {
        await Product.create({
          name: row.name,
          slug: row.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
          sku: row.sku,
          category,
          collection: collection || undefined,
          type: row.type || "",
          price: Number(row.price),
          salePrice: row.salePrice ? Number(row.salePrice) : null,
          description: row.description || "",
          shortDescription: row.shortDescription || "",
          materials: row.materials || "",
          colors: row.colors ? row.colors.split("|").map((s) => s.trim()) : [],
          sizes: row.sizes ? row.sizes.split("|").map((s) => s.trim()) : [],
          care: row.care ? row.care.split("|").map((s) => s.trim()) : [],
          specifications: row.specifications ? row.specifications.split("|").map((s) => s.trim()) : [],
          benefits: row.benefits ? row.benefits.split("|").map((s) => s.trim()) : [],
          useCases: row.useCases ? row.useCases.split("|").map((s) => s.trim()) : [],
          images: [],
          status: "Draft",
          source: "bulk",
        });
        results.successCount++;
      } catch (e) {
        results.failCount++;
        results.errors.push({ row: rowNum, reason: e.message });
      }
    }

    return res.status(200).json(results);
  });
}