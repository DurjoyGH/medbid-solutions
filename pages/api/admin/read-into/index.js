import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    // Ensure defaults exist
    const defaults = [
      { slug: "philosophy", title: "Our Philosophy", content: "...", author: "Admin", status: "Published" },
      { slug: "craftsmanship", title: "Craftsmanship", content: "...", author: "Admin", status: "Published" }
    ];
    for (const d of defaults) {
      await BlogPost.findOneAndUpdate({ slug: d.slug }, { $setOnInsert: d }, { upsert: true });
    }
    const items = await BlogPost.find().sort({ slug: -1 }); // philosophy then craftsmanship
    return res.status(200).json(items);
  }

  if (req.method === "PUT") {
    const session = await getServerSession(req, res, authOptions);
    if (!session || !["super_admin", "editor"].includes(session.user.subRole)) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { slug, ...updateData } = req.body;
    const item = await BlogPost.findOneAndUpdate({ slug }, updateData, { new: true });
    return res.status(200).json(item);
  }

  return res.status(405).end();
}
