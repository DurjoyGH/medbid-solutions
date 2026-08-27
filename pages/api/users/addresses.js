import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  await dbConnect();
  const userId = session.user.id;

  if (req.method === "POST") {
    try {
      const user = await User.findById(userId);
      const newAddress = { ...req.body, isDefault: user.addresses.length === 0 };
      user.addresses.push(newAddress);
      await user.save();
      return res.status(201).json(user.addresses);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const { addressId, isDefault, ...updateData } = req.body;
      const user = await User.findById(userId);
      
      if (isDefault) {
        user.addresses.forEach(addr => addr.isDefault = false);
      }
      
      const address = user.addresses.id(addressId);
      if (!address) return res.status(404).json({ error: "Address not found" });
      
      Object.assign(address, updateData);
      if (isDefault) address.isDefault = true;
      
      await user.save();
      return res.status(200).json(user.addresses);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const { addressId } = req.body;
      const user = await User.findById(userId);
      user.addresses.pull({ _id: addressId });
      await user.save();
      return res.status(200).json(user.addresses);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
