import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import Schedule from "@/models/Schedule";

export default async function handler(req, res) {
  await dbConnect();
  if (req.method !== "GET") return res.status(405).end();

  try {
    // 1. Basic Counts
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const allOrders = await Order.find({}).lean();
    let totalRevenue = 0;
    let revenueThisMonth = 0;
    let revenueLastMonth = 0;
    let ordersThisMonth = 0;
    let ordersLastMonth = 0;
    
    // Calculate total revenue from non-cancelled orders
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

    const validOrders = allOrders.filter(o => o.status !== "Cancelled" && o.status !== "Returned");
    const totalOrders = validOrders.length;
    const totalProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments({ role: "user" });

    const usersThisMonth = await User.countDocuments({ role: "user", createdAt: { $gte: startOfThisMonth } });
    const usersLastMonth = await User.countDocuments({ role: "user", createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } });
    const productsThisMonth = await Product.countDocuments({ createdAt: { $gte: startOfThisMonth } });

    const formatDelta = (curr, prev) => {
      if (prev === 0 && curr === 0) return "0.0%";
      if (prev === 0) return "+100.0%";
      const diff = ((curr - prev) / prev) * 100;
      return (diff > 0 ? "+" : "") + diff.toFixed(1) + "%";
    };

    const revenueDelta = formatDelta(revenueThisMonth, revenueLastMonth);
    const ordersDelta = formatDelta(ordersThisMonth, ordersLastMonth);
    const customersDelta = formatDelta(usersThisMonth, usersLastMonth);
    const productsDelta = productsThisMonth > 0 ? `+${productsThisMonth}` : "0";

    // 3. Low Stock
    const allProductsForStock = await Product.find({}, "name sku sizes").lean();
    const lowStock = allProductsForStock.map(p => ({
      name: p.name,
      sku: p.sku || 'N/A',
      stock: p.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0
    })).sort((a, b) => a.stock - b.stock).slice(0, 3);

    // 2. Recent Orders
    const recentOrders = allOrders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(o => ({
        id: `#${o.orderId || o._id.toString().slice(-6)}`,
        customer: o.shippingAddress?.fullName || 'Customer',
        product: o.items && o.items.length > 0 ? o.items[0].name + (o.items.length > 1 ? ` +${o.items.length - 1} more` : '') : 'N/A',
        amount: `৳${o.total.toLocaleString()}`,
        status: o.status
      }));

    // 4. Upcoming Launches
    const todayStr = new Date().toISOString().split('T')[0];
    const upcomingSchedules = await Schedule.find({
      productStatus: "Coming Soon",
      launchDate: { $gte: todayStr }
    }).sort({ launchDate: 1 }).limit(4).lean();

    const upcomingLaunches = upcomingSchedules.map(s => ({
      name: s.name,
      date: new Date(s.launchDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    }));

    res.status(200).json({
      stats: {
        totalRevenue: `৳${totalRevenue.toLocaleString()}`,
        revenueDelta,
        totalOrders: totalOrders.toString(),
        ordersDelta,
        totalProducts: totalProducts.toString(),
        productsDelta,
        totalCustomers: totalCustomers.toString(),
        customersDelta
      },
      recentOrders,
      lowStock,
      upcomingLaunches
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
