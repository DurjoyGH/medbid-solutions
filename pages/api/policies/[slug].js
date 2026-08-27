import dbConnect from "@/lib/dbConnect";
import Policy from "@/models/Policy";

export default async function handler(req, res) {
  const { slug } = req.query;
  await dbConnect();

  if (req.method === "GET") {
    try {
      const policy = await Policy.findOne({ slug });
      if (!policy) return res.status(404).json({ error: "Policy not found." });
      return res.status(200).json(policy);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET"]);
  return res.status(405).end();
}
