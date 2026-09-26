import dbConnect from "@/lib/mongodb";
import Settings from "@/models/Settings";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "PUT") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.method === "GET") {
      const settings = await Settings.getSingleton();
      return res.status(200).json(settings);
    }

    if (req.method === "PUT") {
      const { section, data } = req.body;
      if (!section || !data) {
        return res.status(400).json({ message: "Section and data are required." });
      }

      const settings = await Settings.getSingleton();
      
      settings[section] = { ...settings[section], ...data };
      settings.updatedBy = session.user.id;
      await settings.save();

      return res.status(200).json(settings);
    }
  } catch (err) {
    console.error("Admin Settings API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}

