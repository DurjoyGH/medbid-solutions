//pages/api/admin/collections/index.js

import dbConnect from "@/lib/dbConnect";
import Collection from "@/models/Collection";
import Product from "@/models/Product";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    const collections = await Collection.find().populate("categories", "name slug").sort({ order: 1, createdAt: -1 });
    const withCounts = await Promise.all(
      collections.map(async (c) => ({
        ...c.toObject(),
        productCount: await Product.countDocuments({ collection: c._id }),
      }))
    );
    return res.status(200).json(withCounts);
  }

  if (req.method === "POST") {
    try {
      const { name, slug, categories, season, description, status, order } = req.body;
      if (!name || !slug || !categories || categories.length === 0) return res.status(400).json({ error: "Name, slug and at least one category are required." });
      const exists = await Collection.findOne({ slug });
      if (exists) return res.status(409).json({ error: "A collection with this slug already exists." });
      const collection = await Collection.create({ name, slug, categories, season, description, status, order });
      return res.status(201).json(collection);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}