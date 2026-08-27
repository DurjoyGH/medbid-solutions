import dbConnect from "@/lib/dbConnect";
import SizeGuide from "@/models/SizeGuide";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      const sizeGuides = await SizeGuide.find().sort({ createdAt: -1 });
      return res.status(200).json(sizeGuides);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { name, category, description, tips, headers, rows } = req.body;
      if (!name || !category) return res.status(400).json({ error: "Name and category are required." });
      
      const sizeGuide = await SizeGuide.create({ name, category, description, tips, headers, rows });
      return res.status(201).json(sizeGuide);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}
