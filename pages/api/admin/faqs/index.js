import dbConnect from "@/lib/dbConnect";
import Faq from "@/models/Faq";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      const faqs = await Faq.find().sort({ createdAt: -1 });
      return res.status(200).json(faqs);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { question, answer } = req.body;
      if (!question || !answer) return res.status(400).json({ error: "Question and answer are required." });
      
      const faq = await Faq.create({ question, answer });
      return res.status(201).json(faq);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}
