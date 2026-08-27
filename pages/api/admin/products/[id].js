//pages/api/admin/products/[id].js

import dbConnect from "@/lib/dbConnect";
import Product from "@/models/Product";
import User from "@/models/User";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { sendNewArrivalEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (req.method === "GET") {
    const product = await Product.findById(id).populate("category").populate("collection");
    if (!product) return res.status(404).json({ error: "Product not found." });
    return res.status(200).json(product);
  }

  if (req.method === "PUT") {
    try {
      const body = req.body;
      if (body.status === "Active" && (!body.images || body.images.length === 0)) {
        return res.status(400).json({ error: "Add at least one image before making this product Active." });
      }
      
      const oldProduct = await Product.findById(id);
      const product = await Product.findByIdAndUpdate(id, body, { new: true, runValidators: true });
      if (!product) return res.status(404).json({ error: "Product not found." });

      if (oldProduct?.status !== "Active" && product.status === "Active") {
        try {
          const populatedProduct = await Product.findById(product._id).populate("collection", "name");
          const subscribedUsers = await User.find({ "notifications.newArrivals": true }).select("email");
          if (subscribedUsers.length > 0) {
            await Promise.all(
              subscribedUsers.map(user => sendNewArrivalEmail(user.email, populatedProduct).catch(() => {}))
            );
          }
        } catch (emailError) {
          console.error("Failed to process new arrival emails on update", emailError);
        }
      }

      return res.status(200).json(product);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

 if (req.method === "DELETE") {
    const product = await Product.findById(id);
    if (product?.images?.length) {
      await Promise.all(product.images.map((url) => deleteFromCloudinary(url)));
    }
    await Product.findByIdAndDelete(id);
    return res.status(200).json({ success: true });
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).end();
}