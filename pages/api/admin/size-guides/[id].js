import dbConnect from "@/lib/dbConnect";
import SizeGuide from "@/models/SizeGuide";

export default async function handler(req, res) {
  const { id } = req.query;
  await dbConnect();

  if (req.method === "GET") {
    try {
      const sizeGuide = await SizeGuide.findById(id);
      if (!sizeGuide) return res.status(404).json({ error: "Size guide not found." });
      return res.status(200).json(sizeGuide);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const { name, category, description, tips, headers, rows } = req.body;
      const sizeGuide = await SizeGuide.findByIdAndUpdate(
        id,
        { name, category, description, tips, headers, rows },
        { new: true, runValidators: true }
      );
      if (!sizeGuide) return res.status(404).json({ error: "Size guide not found." });
      return res.status(200).json(sizeGuide);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const deleted = await SizeGuide.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Size guide not found." });
      return res.status(200).json({ message: "Size guide deleted successfully." });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).end();
}
