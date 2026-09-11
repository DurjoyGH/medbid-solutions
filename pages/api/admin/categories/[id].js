//pages/api/admin/categories/[id].js
import dbConnect from "@/lib/dbConnect";
import Category from "@/models/Category";
import Product from "@/models/Product";

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (req.method === "PUT") {
    try {
      const category = await Category.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      if (!category) return res.status(404).json({ error: "Category not found." });
      return res.status(200).json(category);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    const inUse = await Product.exists({ category: id }) || await Category.exists({ parentCategory: id });
    if (inUse) return res.status(409).json({ error: "This category is linked to products or has subcategories. Remove those first." });
    await Category.findByIdAndDelete(id);
    return res.status(200).json({ success: true });
  }

  res.setHeader("Allow", ["PUT", "DELETE"]);
  return res.status(405).end();
}