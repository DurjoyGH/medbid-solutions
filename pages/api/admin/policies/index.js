import dbConnect from "@/lib/dbConnect";
import Policy from "@/models/Policy";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      const policies = await Policy.find().sort({ createdAt: -1 });
      return res.status(200).json(policies);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { title, slug, content } = req.body;
      if (!title || !slug || !content) return res.status(400).json({ error: "Title, slug, and content are required." });
      
      const exists = await Policy.findOne({ slug });
      if (exists) return res.status(409).json({ error: "A policy with this slug already exists." });
      
      const policy = await Policy.create({ title, slug, content });
      return res.status(201).json(policy);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}
