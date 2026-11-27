// pages/api/admin/dashboard/index.js
import dbConnect from "@/lib/mongodb";
import { getSettings } from '@/lib/settings/server';
import Order from "@/models/Order";
import Product from "@/models/Product";
import Inventory from "@/models/Inventory";
import ProductVariant from "@/models/ProductVariant";
import { requireAdmin } from '@/lib/auth/rbac';
import { canSeeCustomerNames } from '@/lib/admin/privacy';

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const session = await requireAdmin(req, res, 'Dashboard');
  if (!session) return;
  const seesNames = canSeeCustomerNames(session.user);

  await dbConnect();

  try {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // 1. Fetch Orders
    const allOrders = await Order.find({})
      .populate('items.product', 'name slug images')
      .sort({ createdAt: -1 })
      .lean();

    let revenueThisMonth = 0;
    let revenueLastMonth = 0;
    let ordersThisMonth = 0;
    let ordersLastMonth = 0;
    let pendingOrdersCount = 0;

    const productSalesMap = {};

    allOrders.forEach((o) => {
      const s = (o.status || '').toLowerCase();
      const isCancelledOrReturned = s === 'cancelled' || s === 'returned';
      const orderTotal = parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0);
      const oDate = new Date(o.createdAt);

      if (!isCancelledOrReturned) {
        if (oDate >= startOfThisMonth) {
          revenueThisMonth += orderTotal;
          ordersThisMonth += 1;
        } else if (oDate >= startOfLastMonth && oDate < startOfThisMonth) {
          revenueLastMonth += orderTotal;
          ordersLastMonth += 1;
        }

        // Aggregate units sold per product
        (o.items || []).forEach((item) => {
          const pId = item.product?._id?.toString() || item.sku || item.productNameSnapshot;
          if (!productSalesMap[pId]) {
            productSalesMap[pId] = {
              id: pId,
              name: item.productNameSnapshot || item.product?.name || 'Product',
              images: item.product?.images?.[0]?.url
                ? [item.product.images[0].url]
                : (item.product?.images?.[0] ? [item.product.images[0]] : ['/placeholder.png']),
              unitsSold: 0,
            };
          }
          productSalesMap[pId].unitsSold += Number(item.quantity || 1);
        });
      }

      if (['placed', 'confirmed', 'processing', 'pending_payment'].includes(s)) {
        pendingOrdersCount += 1;
      }
    });

    const calcPctChange = (curr, prev) => {
      if (prev === 0 && curr === 0) return 0;
      if (prev === 0) return 100;
      return Number((((curr - prev) / prev) * 100).toFixed(1));
    };

    const revenueChangePct = calcPctChange(revenueThisMonth, revenueLastMonth);
    const ordersChangePct = calcPctChange(ordersThisMonth, ordersLastMonth);

    // 2. Fetch Low Stock Inventory
    const inventories = await Inventory.find({}).populate({
      path: 'variant',
      populate: { path: 'product', select: 'name images' },
    }).lean();

    const { lowStockThreshold } = (await getSettings()).ordersShipping;
    const lowStockProducts = [];
    let lowStockCount = 0;

    inventories.forEach((inv) => {
      const qty = inv.availableQuantity || 0;
      const threshold = lowStockThreshold;
      if (qty <= threshold) {
        lowStockCount += 1;
        const pName = inv.variant?.product?.name || inv.sku || 'Product';
        lowStockProducts.push({
          id: inv._id.toString(),
          name: pName,
          sizes: [
            {
              size: inv.variant?.size || 'Standard',
              quantity: qty,
            },
          ],
        });
      }
    });

    // 3. Recent Orders
    const recentOrders = allOrders.slice(0, 6).map((o) => {
      const rawStatus = o.status || 'placed';
      const formattedStatus = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).replace(/_/g, ' ');

      return {
        orderId: o.orderId,
        customerName: seesNames ? o.shippingAddressSnapshot?.fullName || o.guestName || o.user?.name || 'Customer' : 'Customer',
        paymentMethod: o.paymentMethod || 'Cash on Delivery',
        status: formattedStatus,
        createdAt: o.createdAt,
        total: parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0),
      };
    });

    // 4. Best Selling Products
    let bestSellingProducts = Object.values(productSalesMap)
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    // If fewer than 5, supplement from active catalog
    if (bestSellingProducts.length < 5) {
      const extraProducts = await Product.find({ status: { $ne: 'Archived' } })
        .sort({ clicks: -1, isBestSeller: -1 })
        .limit(5)
        .lean();

      for (const p of extraProducts) {
        if (bestSellingProducts.length >= 5) break;
        const pId = p._id.toString();
        if (!bestSellingProducts.find((x) => x.id === pId || x.name === p.name)) {
          bestSellingProducts.push({
            id: pId,
            name: p.name,
            images: p.images?.[0]?.url
              ? [p.images[0].url]
              : (p.images?.[0] ? [p.images[0]] : ['/placeholder.png']),
            unitsSold: 0,
          });
        }
      }
    }

    return res.status(200).json({
      dashboardKpis: {
        totalRevenue: revenueThisMonth,
        revenueChangePct,
        totalOrders: ordersThisMonth,
        ordersChangePct,
        pendingOrders: pendingOrdersCount,
        lowStockCount,
      },
      recentOrders,
      bestSellingProducts,
      lowStockProducts,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}

