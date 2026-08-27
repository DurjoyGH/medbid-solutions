import dbConnect from "@/lib/dbConnect";
import Schedule from "@/models/Schedule";
import Product from "@/models/Product";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  const { id } = req.query;
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session || !["super_admin", "editor", "order_manager"].includes(session.user.subRole)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (req.method === "PUT") {
    try {
      const payload = { ...req.body, categoryId: req.body.category };
      if (req.body.collection) payload.collectionId = req.body.collection;
      else payload.collectionId = null;

      const schedule = await Schedule.findByIdAndUpdate(id, payload, { new: true });
      if (!schedule) return res.status(404).json({ error: "Not found" });

      if (req.body.products?.length > 0 && req.body.productStatus) {
        await Product.updateMany(
          { _id: { $in: req.body.products } },
          { status: req.body.productStatus }
        );
      }

      return res.status(200).json({
        ...schedule.toObject(),
        id: schedule._id,
        category: schedule.categoryId,
        collection: schedule.collectionId
      });
    } catch (error) {
      return res.status(500).json({ error: "Failed to update schedule" });
    }
  }

  if (req.method === "DELETE") {
    try {
      const schedule = await Schedule.findByIdAndDelete(id);
      if (!schedule) return res.status(404).json({ error: "Not found" });
      return res.status(200).json({ success: true });
    } catch (error) {
      return res.status(500).json({ error: "Failed to delete schedule" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
