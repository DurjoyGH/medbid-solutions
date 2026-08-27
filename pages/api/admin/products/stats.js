import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  await dbConnect();
  
  try {
    const { productId } = req.query;
    if (!productId) return res.status(400).json({ error: "productId is required" });

    const product = await Product.findById(productId).lean();
    if (!product) return res.status(404).json({ error: "Product not found" });

    const orders = await Order.find({
      "items.product": productId,
      status: { $nin: ["Cancelled", "Returned"] }
    }).lean();

    let totalSold = 0;
    let totalRevenue = 0;
    const soldBySize = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.product.toString() === productId) {
          totalSold += item.quantity;
          const itemPrice = item.salePrice || item.price;
          totalRevenue += itemPrice * item.quantity;
          
          if (item.size) {
            soldBySize[item.size] = (soldBySize[item.size] || 0) + item.quantity;
          }
        }
      });
    });

    const currentTotalStock = product.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0;
    const totalAdded = currentTotalStock + totalSold;

    const sizesStats = product.sizes?.map(s => {
      const sold = soldBySize[s.size] || 0;
      return {
        size: s.size,
        currentStock: s.quantity || 0,
        sold,
        initialAdded: (s.quantity || 0) + sold
      };
    }) || [];

    res.status(200).json({
      totalAdded,
      totalSold,
      currentStock: currentTotalStock,
      totalRevenue,
      sizesStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
