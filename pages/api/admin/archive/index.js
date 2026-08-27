import dbConnect from "@/lib/dbConnect";
import Archive from "@/models/Archive";
import Collection from "@/models/Collection";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      const archives = await Archive.find({}).sort({ createdAt: -1 });
      return res.status(200).json(archives);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { collectionRef, ...rest } = req.body;
      if (!collectionRef) return res.status(400).json({ error: "Collection reference is required." });
      
      const coll = await Collection.findById(collectionRef);
      if (!coll) return res.status(404).json({ error: "Linked collection not found." });

      const exists = await Archive.findOne({ collectionRef });
      if (exists) return res.status(409).json({ error: "This collection is already archived." });

      const archive = await Archive.create({
        collectionRef,
        name: coll.name,
        slug: coll.slug,
        season: coll.season,
        ...rest
      });
      return res.status(201).json(archive);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}
