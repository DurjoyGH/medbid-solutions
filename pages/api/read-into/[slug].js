import dbConnect from "@/lib/dbConnect";
import ReadInto from "@/models/ReadInto";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  await dbConnect();
  const { slug } = req.query;
  const item = await ReadInto.findOne({ slug });
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.status(200).json(item);
}
