import dbConnect from "@/lib/mongodb";
import Faq from "@/models/Faq";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "PUT") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.method === "POST") {
      const { question, answer, category, isActive, order } = req.body;
      const faq = await Faq.create({ question, answer, category, isActive, displayOrder: order });
      return res.status(201).json({ id: faq._id.toString(), question: faq.question, answer: faq.answer, category: faq.category, order: faq.displayOrder, isActive: faq.isActive });
    }

    if (req.method === "PUT") {
      // Reorder
      const { orderedIds } = req.body;
      if (orderedIds && Array.isArray(orderedIds)) {
        await Promise.all(orderedIds.map((id, index) => 
          Faq.findByIdAndUpdate(id, { displayOrder: index })
        ));
        return res.status(200).json({ message: "Reordered successfully" });
      }
      return res.status(400).json({ message: "orderedIds array is required" });
    }
  } catch (err) {
    console.error("Faqs API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
