//pages/apiapi/admin/products/index.js

import dbConnect from "@/lib/dbConnect";
import Product from "@/models/Product";
import User from "@/models/User";
import { sendNewArrivalEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    const { status, category, search } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (category && category !== "all") filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }
    const products = await Product.find(filter)
      .populate("category", "name slug")
      .populate("collection", "name slug")
      .sort({ createdAt: -1 });
    return res.status(200).json(products);
  }

  if (req.method === "POST") {
    try {
      const body = req.body;
      if (!body.name || !body.sku || !body.category || !body.price) {
        return res.status(400).json({ error: "Name, SKU, Category, and Price are required." });
      }
      const skuExists = await Product.findOne({ sku: body.sku });
      if (skuExists) return res.status(409).json({ error: "A product with this SKU already exists." });

      if (body.status === "Active" && (!body.images || body.images.length === 0)) {
        body.status = "Draft"; // can't go live without a photo
      }

      const product = await Product.create(body);

      if (product.status === "Active") {
        try {
          const populatedProduct = await Product.findById(product._id).populate("collection", "name");
          const subscribedUsers = await User.find({ "notifications.newArrivals": true }).select("email");
          if (subscribedUsers.length > 0) {
            await Promise.all(
              subscribedUsers.map(user => sendNewArrivalEmail(user.email, populatedProduct).catch(() => {}))
            );
          }
        } catch (emailError) {
          console.error("Failed to process new arrival emails", emailError);
        }
      }

      return res.status(201).json(product);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}