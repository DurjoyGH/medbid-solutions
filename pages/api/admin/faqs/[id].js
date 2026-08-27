import dbConnect from "@/lib/dbConnect";
import Faq from "@/models/Faq";

export default async function handler(req, res) {
  const { id } = req.query;
  await dbConnect();

  if (req.method === "GET") {
    try {
      const faq = await Faq.findById(id);
      if (!faq) return res.status(404).json({ error: "FAQ not found." });
      return res.status(200).json(faq);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const { question, answer } = req.body;
      const faq = await Faq.findByIdAndUpdate(
        id,
        { question, answer },
        { new: true, runValidators: true }
      );
      if (!faq) return res.status(404).json({ error: "FAQ not found." });
      return res.status(200).json(faq);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const deleted = await Faq.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "FAQ not found." });
      return res.status(200).json({ message: "FAQ deleted successfully." });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).end();
}
