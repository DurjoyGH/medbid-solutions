import dbConnect from "@/lib/dbConnect";
import ReadInto from "@/models/ReadInto";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  await dbConnect();
  const items = await ReadInto.find().sort({ slug: -1 }); // philosophy then craftsmanship
  return res.status(200).json(items);
}
