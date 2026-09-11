import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  await dbConnect();
  const { slug } = req.query;
  const item = await BlogPost.findOne({ slug });
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.status(200).json(item);
}
