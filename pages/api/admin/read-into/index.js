import dbConnect from "@/lib/mongodb";
import BlogPost from "@/models/BlogPost";
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await requireAdmin(req, res, 'Blog');
    if (!session) return;

    if (req.method === "GET") {
      const posts = await BlogPost.find({}).sort({ publishedAt: -1 }).lean();
      return res.status(200).json(posts.map(p => ({ ...p, id: p._id.toString() })));
    }

    if (req.method === "POST") {
      const { title, slug, category, author, publishedAt, status, coverImage, excerpt, seoTitle, seoDescription, sections, closingText } = req.body;
      
      const existing = await BlogPost.findOne({ slug });
      if (existing) {
        return res.status(409).json({ message: "A post with this slug already exists." });
      }

      const post = await BlogPost.create({
        title, slug, category, author, publishedAt, status, coverImage, excerpt, seoTitle, seoDescription, sections, closingText
      });

      return res.status(201).json({ ...post.toObject(), id: post._id.toString() });
    }
  } catch (err) {
    console.error("Blog API Error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
