import dbConnect from "@/lib/dbConnect";
import Coupon from "@/models/Coupon";

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (req.method === "PUT") {
    try {
      const body = req.body;
      if (!body.code || !body.value) {
        return res.status(400).json({ error: "Code and value are required." });
      }
      const existing = await Coupon.findOne({ code: body.code, _id: { $ne: id } });
      if (existing) {
        return res.status(409).json({ error: "Another coupon with this code already exists." });
      }

      const updated = await Coupon.findByIdAndUpdate(id, body, { new: true });
      if (!updated) return res.status(404).json({ error: "Coupon not found" });
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const deleted = await Coupon.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Coupon not found" });
      return res.status(200).json({ message: "Coupon deleted successfully" });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["PUT", "DELETE"]);
  return res.status(405).end();
}
