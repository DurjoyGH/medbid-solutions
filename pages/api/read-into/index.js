import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  await dbConnect();
  const items = await BlogPost.find({ status: 'Published' }).sort({ publishedAt: -1, slug: -1 }); 
  return res.status(200).json(items);
}
