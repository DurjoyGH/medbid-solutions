import dbConnect from "@/lib/dbConnect";
import ReadInto from "@/models/ReadInto";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    // Ensure defaults exist
    const defaults = [
      { slug: "philosophy", title: "Our Philosophy" },
      { slug: "craftsmanship", title: "Craftsmanship" }
    ];
    for (const d of defaults) {
      await ReadInto.findOneAndUpdate({ slug: d.slug }, { $setOnInsert: d }, { upsert: true });
    }
    const items = await ReadInto.find().sort({ slug: -1 }); // philosophy then craftsmanship
    return res.status(200).json(items);
  }

  if (req.method === "PUT") {
    const session = await getServerSession(req, res, authOptions);
    if (!session || !["super_admin", "editor"].includes(session.user.subRole)) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { slug, ...updateData } = req.body;
    const item = await ReadInto.findOneAndUpdate({ slug }, updateData, { new: true });
    return res.status(200).json(item);
  }

  return res.status(405).end();
}
