import dbConnect from "@/lib/mongodb";
import SizeGuide from "@/models/SizeGuide";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.method === "GET") {
      const guides = await SizeGuide.find({}).sort({ createdAt: -1 }).lean();
      
      const formattedGuides = guides.map((g) => ({
        id: g._id.toString(),
        name: g.name,
        category: g.category || g.tag, // handle legacy 'tag' field if present
        description: g.description,
        headers: g.headers,
        rows: g.rows,
        tips: g.tips
      }));

      return res.status(200).json(formattedGuides);
    }

    if (req.method === "POST") {
      const { name, category, description, headers, rows, tips } = req.body;
      if (!name || !category) {
        return res.status(400).json({ message: "Name and category are required." });
      }

      const newGuide = await SizeGuide.create({
        name,
        category,
        description,
        headers,
        rows,
        tips
      });

      return res.status(201).json({
        id: newGuide._id.toString(),
        name: newGuide.name,
        category: newGuide.category,
        description: newGuide.description,
        headers: newGuide.headers,
        rows: newGuide.rows,
        tips: newGuide.tips
      });
    }
  } catch (err) {
    console.error("Size Guides API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
