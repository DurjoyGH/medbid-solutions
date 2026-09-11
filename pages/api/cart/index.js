import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import dbConnect from "@/lib/mongodb";
import Cart from "@/models/Cart";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  await dbConnect();
  const userId = session.user.id;

  if (req.method === "GET") {
    try {
      let cart = await Cart.findOne({ user: userId }).populate("items.product");
      if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
      }
      return res.status(200).json(cart);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { productId, quantity, size, color } = req.body;
      let cart = await Cart.findOne({ user: userId });
      if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
      }

      // Check if item exists
      const existingItemIndex = cart.items.findIndex(
        (item) =>
          item.product.toString() === productId &&
          item.size === size &&
          item.color === color
      );

      if (existingItemIndex > -1) {
        cart.items[existingItemIndex].quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity, size, color });
      }

      await cart.save();
      return res.status(200).json(cart);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const { itemId, quantity } = req.body;
      let cart = await Cart.findOne({ user: userId });
      if (!cart) return res.status(404).json({ error: "Cart not found" });

      const item = cart.items.id(itemId);
      if (item) {
        item.quantity = quantity;
        await cart.save();
      }
      return res.status(200).json(cart);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const { itemId } = req.body;
      let cart = await Cart.findOne({ user: userId });
      if (!cart) return res.status(404).json({ error: "Cart not found" });

      cart.items = cart.items.filter((item) => item._id.toString() !== itemId);
      await cart.save();
      return res.status(200).json(cart);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
