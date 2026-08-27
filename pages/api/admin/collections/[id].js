//pages/api/admin/collections/[id].js

import dbConnect from "@/lib/dbConnect";
import Collection from "@/models/Collection";
import Product from "@/models/Product";

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (req.method === "PUT") {
    try {
      const collection = await Collection.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      if (!collection) return res.status(404).json({ error: "Collection not found." });
      return res.status(200).json(collection);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    const inUse = await Product.exists({ collection: id });
    if (inUse) return res.status(409).json({ error: "This collection has products linked to it. Remove them first." });
    await Collection.findByIdAndDelete(id);
    return res.status(200).json({ success: true });
  }

  res.setHeader("Allow", ["PUT", "DELETE"]);
  return res.status(405).end();
}