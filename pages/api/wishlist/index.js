import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import dbConnect from "@/lib/mongodb";
import Wishlist from "@/models/Wishlist";
import Product from "@/models/Product"; // ensure registered

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  await dbConnect();
  const userId = session.user.id;

  if (req.method === "GET") {
    try {
      let wishlist = await Wishlist.findOne({ user: userId }).populate("items");
      if (!wishlist) {
        wishlist = await Wishlist.create({ user: userId, items: [] });
      }
      return res.status(200).json(wishlist);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { productId } = req.body;
      let wishlist = await Wishlist.findOne({ user: userId });
      if (!wishlist) {
        wishlist = await Wishlist.create({ user: userId, items: [] });
      }

      const itemIndex = wishlist.items.findIndex(
        (item) => item.toString() === productId
      );

      if (itemIndex > -1) {
        // Remove if exists
        wishlist.items.splice(itemIndex, 1);
      } else {
        // Add if not exists
        wishlist.items.push(productId);
      }

      await wishlist.save();
      return res.status(200).json(wishlist);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
