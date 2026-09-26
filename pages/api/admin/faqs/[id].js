import dbConnect from "@/lib/mongodb";
import Faq from "@/models/Faq";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "PUT" && req.method !== "DELETE") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.query;

    if (req.method === "PUT") {
      const { question, answer, category, isActive } = req.body;
      const faq = await Faq.findByIdAndUpdate(
        id,
        { question, answer, category, isActive },
        { new: true }
      );
      if (!faq) return res.status(404).json({ message: "FAQ not found." });
      return res.status(200).json({ id: faq._id.toString(), question: faq.question, answer: faq.answer, category: faq.category, order: faq.displayOrder, isActive: faq.isActive });
    }

    if (req.method === "DELETE") {
      const faq = await Faq.findByIdAndDelete(id);
      if (!faq) return res.status(404).json({ message: "FAQ not found." });
      return res.status(200).json({ message: "FAQ deleted successfully." });
    }
  } catch (err) {
    console.error("FAQ API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
