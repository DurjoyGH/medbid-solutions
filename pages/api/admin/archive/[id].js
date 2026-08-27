import dbConnect from "@/lib/dbConnect";
import Archive from "@/models/Archive";

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (req.method === "PUT") {
    try {
      const updated = await Archive.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated) return res.status(404).json({ error: "Archive not found" });
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const deleted = await Archive.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Archive not found" });
      return res.status(200).json({ message: "Archive deleted successfully" });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["PUT", "DELETE"]);
  return res.status(405).end();
}
