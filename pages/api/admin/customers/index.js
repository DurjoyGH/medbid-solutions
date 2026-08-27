import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Order from "@/models/Order";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      // Find all users (can filter by role if needed, e.g. role: 'user')
      const users = await User.find({ role: "user" }).sort({ createdAt: -1 }).lean();

      // For each user, fetch their orders
      const customers = await Promise.all(
        users.map(async (user) => {
          const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).lean();

          const formattedOrders = orders.map((o) => ({
            id: o.orderId,
            date: new Date(o.createdAt).toLocaleDateString("en-CA"), // YYYY-MM-DD
            product: o.items.map((i) => i.name).join(", "),
            amount: o.total,
            status: o.status,
          }));

          const totalOrders = orders.length;
          const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

          return {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || "N/A",
            image: user.image || null,
            joined: new Date(user.createdAt).toLocaleDateString("en-CA"),
            totalOrders,
            totalSpent,
            status: user.approved || user.isVerified ? "Active" : "Unverified",
            orders: formattedOrders,
          };
        })
      );

      return res.status(200).json(customers);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET"]);
  return res.status(405).end();
}
