//pages/api/admin/categories/index.js
import dbConnect from "@/lib/dbConnect";
import Category from "@/models/Category";
import Product from "@/models/Product";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    const categories = await Category.find().sort({ order: 1, createdAt: -1 });
    const withCounts = await Promise.all(
      categories.map(async (c) => ({
        ...c.toObject(),
        productCount: await Product.countDocuments({ category: c._id }),
      }))
    );
    return res.status(200).json(withCounts);
  }

  if (req.method === "POST") {
    try {
      const { name, slug, description, status, order } = req.body;
      if (!name || !slug) return res.status(400).json({ error: "Name and slug are required." });
      const exists = await Category.findOne({ slug });
      if (exists) return res.status(409).json({ error: "A category with this slug already exists." });
      const category = await Category.create({ name, slug, description, status, order });
      return res.status(201).json(category);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}