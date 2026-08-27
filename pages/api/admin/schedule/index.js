import dbConnect from "@/lib/dbConnect";
import Schedule from "@/models/Schedule";
import Product from "@/models/Product";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session || !["super_admin", "editor", "order_manager"].includes(session.user.subRole)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (req.method === "GET") {
    try {
      const schedules = await Schedule.find({}).sort({ launchDate: -1 });
      // Map _id to id for the frontend
      const mapped = schedules.map(s => ({
        ...s.toObject(),
        id: s._id,
        category: s.categoryId,
        collection: s.collectionId
      }));
      return res.status(200).json(mapped);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch schedules" });
    }
  }

  if (req.method === "POST") {
    try {
      const payload = { ...req.body, categoryId: req.body.category };
      if (req.body.collection) payload.collectionId = req.body.collection;

      const schedule = await Schedule.create(payload);
      
      // Instantly update product statuses if scheduled
      if (req.body.products?.length > 0 && req.body.productStatus) {
        await Product.updateMany(
          { _id: { $in: req.body.products } },
          { status: req.body.productStatus }
        );
      }
      
      return res.status(201).json({
        ...schedule.toObject(),
        id: schedule._id,
        category: schedule.categoryId,
        collection: schedule.collectionId
      });
    } catch (error) {
      return res.status(500).json({ error: "Failed to create schedule" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
