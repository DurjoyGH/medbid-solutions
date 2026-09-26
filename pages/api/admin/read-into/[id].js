import dbConnect from "@/lib/mongodb";
import BlogPost from "@/models/BlogPost";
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
      const { title, slug, category, author, publishedAt, status, coverImage, excerpt, seoTitle, seoDescription, sections, closingText } = req.body;
      
      const existing = await BlogPost.findOne({ slug, _id: { $ne: id } });
      if (existing) {
        return res.status(409).json({ message: "A post with this slug already exists." });
      }

      const post = await BlogPost.findByIdAndUpdate(
        id,
        { title, slug, category, author, publishedAt, status, coverImage, excerpt, seoTitle, seoDescription, sections, closingText },
        { new: true }
      );

      if (!post) return res.status(404).json({ message: "Post not found." });

      return res.status(200).json({ ...post.toObject(), id: post._id.toString() });
    }

    if (req.method === "DELETE") {
      const post = await BlogPost.findByIdAndDelete(id);
      if (!post) return res.status(404).json({ message: "Post not found." });
      return res.status(200).json({ message: "Post deleted successfully." });
    }
  } catch (err) {
    console.error("Blog API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
