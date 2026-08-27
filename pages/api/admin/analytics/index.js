import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";

export default async function handler(req, res) {
  await dbConnect();
  if (req.method !== "GET") return res.status(405).end();

  try {
    // 1. Top 5 Clicked Products
    const topClickedProducts = await Product.find({})
      .sort({ clicks: -1 })
      .limit(5)
      .select("name clicks")
      .lean();

    const allProducts = await Product.find({}).select("clicks").lean();
    const totalClicks = allProducts.reduce((acc, p) => acc + (p.clicks || 0), 0);
    const topClicked = topClickedProducts.map(p => ({
      name: p.name,
      clicks: p.clicks || 0,
      percent: totalClicks > 0 ? Math.round(((p.clicks || 0) / totalClicks) * 100) : 0
    }));

    // 2. Orders & Revenue (MTD vs Last Month)
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    const allOrders = await Order.find({}).lean();
    
    let totalRevenue = 0;
    let revenueThisMonth = 0;
    let revenueLastMonth = 0;
    let ordersThisMonth = 0;
    let ordersLastMonth = 0;

    allOrders.forEach(o => {
      if (o.status !== "Cancelled" && o.status !== "Returned") {
        const orderRev = o.total - (o.shippingFee || 0);
        totalRevenue += orderRev;
        const oDate = new Date(o.createdAt);
        if (oDate >= startOfThisMonth) {
          revenueThisMonth += orderRev;
          ordersThisMonth++;
        } else if (oDate >= startOfLastMonth && oDate < startOfThisMonth) {
          revenueLastMonth += orderRev;
          ordersLastMonth++;
        }
      }
    });

    const revenueDelta = revenueLastMonth > 0 ? (((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100).toFixed(1) : (revenueThisMonth > 0 ? "100.0" : "0.0");
    const ordersDelta = ordersLastMonth > 0 ? (((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100).toFixed(1) : (ordersThisMonth > 0 ? "100.0" : "0.0");

    // 3. New Customers (MTD vs Last Month)
    const usersThisMonth = await User.countDocuments({ role: "user", createdAt: { $gte: startOfThisMonth } });
    const usersLastMonth = await User.countDocuments({ role: "user", createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } });
    const usersDelta = usersLastMonth > 0 ? (((usersThisMonth - usersLastMonth) / usersLastMonth) * 100).toFixed(1) : (usersThisMonth > 0 ? "100.0" : "0.0");

    // 4. Monthly Revenue (Last 6 Months)
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      
      const monthOrders = allOrders.filter(o => {
        const oDate = new Date(o.createdAt);
        return o.status !== "Cancelled" && o.status !== "Returned" && oDate >= d && oDate < endD;
      });
      
      monthlyRevenue.push({
        month: d.toLocaleDateString("en-US", { month: "short" }),
        revenue: monthOrders.reduce((acc, o) => acc + (o.total - (o.shippingFee || 0)), 0),
        orders: monthOrders.length
      });
    }

    // 5. Top Products by Revenue
    const productRevenueMap = {};
    allOrders.forEach(o => {
      if (o.status !== "Cancelled" && o.status !== "Returned") {
        o.items.forEach(item => {
          const pId = item.product?.toString() || item.name;
          if (!pId) return;
          if (!productRevenueMap[pId]) {
            productRevenueMap[pId] = { name: item.name || "Unknown Product", revenue: 0, units: 0 };
          }
          productRevenueMap[pId].revenue += item.price * item.quantity;
          productRevenueMap[pId].units += item.quantity;
        });
      }
    });

    let topProductsArr = Object.values(productRevenueMap);
    topProductsArr.sort((a, b) => b.revenue - a.revenue);
    topProductsArr = topProductsArr.slice(0, 5);
    const totalRevAllProds = topProductsArr.reduce((acc, p) => acc + p.revenue, 0);
    const topProducts = topProductsArr.map(p => ({
      ...p,
      percent: totalRevAllProds > 0 ? Math.round((p.revenue / totalRevAllProds) * 100) : 0
    }));

    // 6. Recent Activity
    const recentActivity = allOrders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(o => ({
        event: "New order placed",
        detail: `#${o.orderId || o._id.toString().slice(-6)} — ${o.shippingAddress?.fullName || 'Customer'}`,
        time: new Date(o.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      }));

    res.status(200).json({
      topClicked,
      totalRevenue,
      revenueDelta,
      ordersThisMonth,
      ordersDelta,
      usersThisMonth,
      usersDelta,
      monthlyRevenue,
      topProducts,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
