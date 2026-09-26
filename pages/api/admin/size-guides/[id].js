import dbConnect from "@/lib/mongodb";
import SizeGuide from "@/models/SizeGuide";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== "PUT" && req.method !== "DELETE") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.method === "PUT") {
      const { name, category, description, headers, rows, tips } = req.body;
      if (!name || !category) {
        return res.status(400).json({ message: "Name and category are required." });
      }

      const updatedGuide = await SizeGuide.findByIdAndUpdate(
        id,
        { name, category, description, headers, rows, tips },
        { new: true }
      );

      if (!updatedGuide) {
        return res.status(404).json({ message: "Size Guide not found." });
      }

      return res.status(200).json({
        id: updatedGuide._id.toString(),
        name: updatedGuide.name,
        category: updatedGuide.category,
        description: updatedGuide.description,
        headers: updatedGuide.headers,
        rows: updatedGuide.rows,
        tips: updatedGuide.tips
      });
    }

    if (req.method === "DELETE") {
      const deletedGuide = await SizeGuide.findByIdAndDelete(id);
      if (!deletedGuide) {
        return res.status(404).json({ message: "Size Guide not found." });
      }

      return res.status(200).json({ message: "Size Guide deleted successfully." });
    }
  } catch (err) {
    console.error("Size Guide API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
