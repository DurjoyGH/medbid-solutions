import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export default async function handler(req, res) {
  await connectDB();

  const { id } = req.query;

  // GET single user
  if (req.method === "GET") {
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, data: user });
  }

  // PUT - update user
  if (req.method === "PUT") {
    const { name, email, image } = req.body;
    // ⚠️ Password update excluded here — handle separately when adding auth

    const user = await User.findByIdAndUpdate(
      id,
      { name, email, image },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, data: user });
  }

  // DELETE user
  if (req.method === "DELETE") {
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, message: "User deleted" });
  }

  res.status(405).json({ message: "Method not allowed" });
}