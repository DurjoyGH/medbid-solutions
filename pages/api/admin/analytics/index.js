// pages/api/admin/analytics/index.js
import dbConnect from "@/lib/mongodb";
import { getSettings } from '@/lib/settings/server';
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import Coupon from "@/models/Coupon";
import CouponUsage from "@/models/CouponUsage";
import ReturnRequest from "@/models/ReturnRequest";
import Inventory from "@/models/Inventory";
import ProductVariant from "@/models/ProductVariant";
import AuditLog from "@/models/AuditLog";
import { requireAdmin } from '@/lib/auth/rbac';
import { limitAnalytics } from '@/lib/admin/privacy';

function formatTimeAgo(date) {
  if (!date) return 'Recently';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return `${Math.max(seconds, 1)}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const session = await requireAdmin(req, res, 'Analytics & Reports');
  if (!session) return;

  await dbConnect();

  try {
    const now = new Date();

    // 1. Fetch Orders
    const allOrders = await Order.find({})
      .populate('items.product', 'name slug images clicks')
      .populate('user', 'name email createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const validOrders = allOrders.filter(
      (o) => (o.status || '').toLowerCase() !== 'cancelled' && (o.status || '').toLowerCase() !== 'returned'
    );

    // ---------------- 1. Sales by Period (Daily, Monthly, Yearly) ----------------
    // Daily (Last 7 Days)
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const nextD = new Date(d);
      nextD.setDate(nextD.getDate() + 1);

      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayOrders = validOrders.filter((o) => {
        const oDate = new Date(o.createdAt);
        return oDate >= d && oDate < nextD;
      });

      const dayRevenue = dayOrders.reduce(
        (sum, o) => sum + parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0),
        0
      );

      daily.push({
        label,
        revenue: dayRevenue,
        orders: dayOrders.length,
        provisional: i === 0,
      });
    }

    // Monthly (Last 6 Months)
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const label = d.toLocaleDateString('en-US', { month: 'short' });

      const monthOrders = validOrders.filter((o) => {
        const oDate = new Date(o.createdAt);
        return oDate >= d && oDate < nextD;
      });

      const monthRevenue = monthOrders.reduce(
        (sum, o) => sum + parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0),
        0
      );

      monthly.push({
        label,
        revenue: monthRevenue,
        orders: monthOrders.length,
        provisional: i === 0,
      });
    }

    // Yearly (Last 3 Years)
    const yearly = [];
    const currentYear = now.getFullYear();
    for (let y = currentYear - 2; y <= currentYear; y++) {
      const startY = new Date(y, 0, 1);
      const endY = new Date(y + 1, 0, 1);
      const label = y.toString();

      const yearOrders = validOrders.filter((o) => {
        const oDate = new Date(o.createdAt);
        return oDate >= startY && oDate < endY;
      });

      const yearRevenue = yearOrders.reduce(
        (sum, o) => sum + parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0),
        0
      );

      yearly.push({
        label,
        revenue: yearRevenue,
        orders: yearOrders.length,
        provisional: y === currentYear,
      });
    }

    const salesByPeriod = { daily, monthly, yearly };

    // ---------------- 2. Top Clicked Products ----------------
    const topClickedRaw = await Product.find({ status: { $ne: 'Archived' } })
      .sort({ clicks: -1 })
      .limit(5)
      .select('name clicks')
      .lean();

    const maxClicks = Math.max(...topClickedRaw.map((p) => p.clicks || 0), 1);
    const topClickedProducts = topClickedRaw.map((p) => ({
      name: p.name,
      clicks: p.clicks || 0,
      percent: Math.round(((p.clicks || 0) / maxClicks) * 100),
    }));

    // ---------------- 3. Top Products by Revenue ----------------
    const prodRevMap = {};
    validOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const name = item.productNameSnapshot || item.name || item.product?.name || 'Product';
        if (!prodRevMap[name]) {
          prodRevMap[name] = { name, units: 0, revenue: 0 };
        }
        const qty = Number(item.quantity || 1);
        const price = parseFloat(item.unitPrice?.toString() || item.price?.toString() || 0);
        prodRevMap[name].units += qty;
        prodRevMap[name].revenue += (price * qty);
      });
    });

    let topProductsByRevenue = Object.values(prodRevMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    if (topProductsByRevenue.length < 5) {
      const dbProducts = await Product.find({ status: { $ne: 'Archived' } })
        .sort({ clicks: -1, isBestSeller: -1 })
        .limit(5)
        .lean();

      for (const p of dbProducts) {
        if (topProductsByRevenue.length >= 5) break;
        if (!topProductsByRevenue.find((x) => x.name === p.name)) {
          topProductsByRevenue.push({
            name: p.name,
            units: 0,
            revenue: 0,
          });
        }
      }
    }

    const maxRev = Math.max(...topProductsByRevenue.map((p) => p.revenue), 1);
    topProductsByRevenue = topProductsByRevenue.map((p) => ({
      ...p,
      percent: Math.round((p.revenue / maxRev) * 100),
    }));

    // ---------------- 4. Top Customers ----------------
    const custMap = {};
    allOrders.forEach((o) => {
      const email =
        o.user?.email ||
        o.guestEmail ||
        o.customerEmail ||
        o.shippingAddressSnapshot?.email ||
        (o.guestPhone ? `${o.guestPhone}@medbidsolutions.guest` : 'guest@medbidsolutions.customer');

      const name = o.shippingAddressSnapshot?.fullName || o.guestName || o.user?.name || 'Customer';

      if (!custMap[email]) {
        custMap[email] = { name, email, orders: 0, totalSpent: 0 };
      }

      custMap[email].orders += 1;
      const s = (o.status || '').toLowerCase();
      if (s !== 'cancelled' && s !== 'returned') {
        custMap[email].totalSpent += parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0);
      }
    });

    let topCustomers = Object.values(custMap)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 6);

    if (topCustomers.length < 6) {
      const regUsers = await User.find({}).limit(6).lean();
      for (const u of regUsers) {
        if (topCustomers.length >= 6) break;
        if (!topCustomers.find((c) => c.email === u.email)) {
          topCustomers.push({
            name: u.name || 'Registered Customer',
            email: u.email,
            orders: 0,
            totalSpent: 0,
          });
        }
      }
    }

    // ---------------- 5. Customer Growth (Last 6 Months) ----------------
    const customerGrowth = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthLabel = d.toLocaleDateString('en-US', { month: 'short' });

      const newUsersCount = await User.countDocuments({
        createdAt: { $gte: d, $lt: nextD },
      });

      const guestOrdersInMonth = allOrders.filter((o) => {
        const oDate = new Date(o.createdAt);
        return !o.user && oDate >= d && oDate < nextD;
      });
      const uniqueGuests = new Set(
        guestOrdersInMonth.map((o) => o.guestPhone || o.guestEmail || o.orderId)
      ).size;

      customerGrowth.push({
        month: monthLabel,
        newCustomers: newUsersCount + uniqueGuests,
        provisional: i === 0,
      });
    }

    // ---------------- 6. Payment Breakdown ----------------
    const standardPaymentMethods = ['Cash on Delivery', 'bKash', 'Nagad', 'Card', 'Rocket', 'SSLCommerz'];
    const paymentMap = {};
    standardPaymentMethods.forEach((m) => {
      paymentMap[m] = { method: m, orders: 0, revenue: 0 };
    });

    allOrders.forEach((o) => {
      const method = o.paymentMethod || 'Cash on Delivery';
      if (!paymentMap[method]) {
        paymentMap[method] = { method, orders: 0, revenue: 0 };
      }
      paymentMap[method].orders += 1;
      const s = (o.status || '').toLowerCase();
      if (s !== 'cancelled' && s !== 'returned') {
        paymentMap[method].revenue += parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0);
      }
    });

    const paymentList = Object.values(paymentMap).sort((a, b) => b.revenue - a.revenue);
    const maxPayRev = Math.max(...paymentList.map((p) => p.revenue), 1);
    const paymentBreakdown = paymentList.map((p) => ({
      ...p,
      percent: Math.round((p.revenue / maxPayRev) * 100),
    }));

    // ---------------- 7. Coupon Usage ----------------
    const allCoupons = await Coupon.find({}).lean();
    const allUsages = await CouponUsage.find({}).lean();

    const couponUsage = allCoupons.map((c) => {
      const usages = allUsages.filter((u) => u.coupon?.toString() === c._id.toString());
      const ordersWithCoupon = allOrders.filter(
        (o) => (o.couponCode || '').toLowerCase() === c.code.toLowerCase()
      );
      const timesUsed = Math.max(usages.length, ordersWithCoupon.length);
      const totalDiscount = ordersWithCoupon.reduce(
        (sum, o) => sum + parseFloat(o.discountTotal?.toString() || 0),
        0
      );

      const type = c.discountType === 'percentage' ? 'Percentage' : 'Fixed';
      const valNumber = parseFloat(c.discountValue?.toString() || 0);
      const value = c.discountType === 'percentage' ? `${valNumber}%` : `৳${valNumber.toLocaleString()}`;
      const status = c.isActive ? 'Active' : 'Inactive';

      return {
        code: c.code,
        type,
        value,
        timesUsed,
        totalDiscount,
        status,
      };
    });

    // ---------------- 8. Refund Report ----------------
    const returnRequests = await ReturnRequest.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    let refundReport = returnRequests.map((r) => ({
      orderId: r.orderNumber,
      customer: r.user?.name || 'Customer',
      amount: parseFloat(r.refundAmount?.toString() || 0),
      method: r.refundMethod || 'N/A',
      reason: r.reason,
      status: r.status,
      date: new Date(r.createdAt).toISOString().split('T')[0],
    }));

    // If ReturnRequests is empty, check cancelled/returned orders from Order
    if (refundReport.length === 0) {
      const cancelledOrReturnedOrders = allOrders.filter(
        (o) => (o.status || '').toLowerCase() === 'cancelled' || (o.status || '').toLowerCase() === 'returned'
      );
      refundReport = cancelledOrReturnedOrders.map((o) => ({
        orderId: o.orderId,
        customer: o.shippingAddressSnapshot?.fullName || o.guestName || o.user?.name || 'Customer',
        amount: parseFloat(o.grandTotal?.toString() || o.total?.toString() || 0),
        method: o.paymentMethod || 'Manual Adjustment',
        reason: o.statusHistory?.find((h) => (h.status || '').toLowerCase() === 'cancelled')?.note || 'Order cancelled',
        status: (o.status || '').toLowerCase() === 'returned' ? 'Refunded' : 'Cancelled',
        date: new Date(o.createdAt).toISOString().split('T')[0],
      }));
    }

    // ---------------- 9. Order Status Breakdown ----------------
    const orderStatusBreakdown = {
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
      Returned: 0,
    };

    allOrders.forEach((o) => {
      const s = (o.status || '').toLowerCase();
      if (['placed', 'confirmed', 'processing', 'pending_payment'].includes(s)) {
        orderStatusBreakdown.Processing += 1;
      } else if (['shipped', 'out_for_delivery'].includes(s)) {
        orderStatusBreakdown.Shipped += 1;
      } else if (s === 'delivered') {
        orderStatusBreakdown.Delivered += 1;
      } else if (s === 'cancelled') {
        orderStatusBreakdown.Cancelled += 1;
      } else if (s === 'returned') {
        orderStatusBreakdown.Returned += 1;
      }
    });

    // ---------------- 10 & 11. Inventory Summary & Low Stock ----------------
    const allInventories = await Inventory.find({})
      .populate({
        path: 'variant',
        populate: { path: 'product', select: 'name sku' },
      })
      .lean();

    const totalSkus = allInventories.length || (await Product.countDocuments());
    const totalUnits = allInventories.reduce((sum, inv) => sum + (inv.availableQuantity || 0), 0);

    const { lowStockThreshold } = (await getSettings()).ordersShipping;
    const lowStockItems = [];
    let outOfStockCount = 0;
    let lowStockCount = 0;

    allInventories.forEach((inv) => {
      const qty = inv.availableQuantity || 0;
      const threshold = lowStockThreshold;
      if (qty <= 0) {
        outOfStockCount += 1;
        lowStockItems.push({
          name: inv.variant?.product?.name || 'Product',
          sku: inv.sku,
          quantity: qty,
          threshold,
          status: 'out-of-stock',
        });
      } else if (qty <= threshold) {
        lowStockCount += 1;
        lowStockItems.push({
          name: inv.variant?.product?.name || 'Product',
          sku: inv.sku,
          quantity: qty,
          threshold,
          status: 'low-stock',
        });
      }
    });

    const inventorySummary = {
      totalSkus,
      totalUnits,
      lowStockCount,
      outOfStockCount,
    };

    const lowStockInventory = lowStockItems.slice(0, 10);

    // ---------------- 12. Recent Activity ----------------
    const auditLogs = session.user.permissions.includes('Audit Logs')
      ? await AuditLog.find({}).sort({ createdAt: -1 }).limit(6).lean()
      : [];

    let recentActivity = auditLogs.map((a) => {
      let eventTitle = a.action;
      if (a.action === 'order.status_changed') {
        eventTitle = 'Order Status Changed';
      } else if (a.action === 'product.created') {
        eventTitle = 'Product Created';
      } else if (a.action === 'product.updated') {
        eventTitle = 'Product Updated';
      } else if (a.action === 'coupon.created') {
        eventTitle = 'Coupon Created';
      } else {
        eventTitle = a.action.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      }

      let detail = `${a.targetEntity}: ${a.targetId || ''}`;
      if (a.newValue?.status) {
        detail = `${a.targetId || 'Order'} changed to ${a.newValue.status}`;
      }

      return {
        event: eventTitle,
        detail,
        time: formatTimeAgo(a.createdAt),
      };
    });

    // If audit logs are empty, use recent orders as activity
    if (recentActivity.length === 0) {
      recentActivity = allOrders.slice(0, 5).map((o) => ({
        event: 'Order Placed',
        detail: `${o.orderId} — ${o.shippingAddressSnapshot?.fullName || o.guestName || 'Customer'}`,
        time: formatTimeAgo(o.createdAt),
      }));
    }

    return res.status(200).json(limitAnalytics(session.user, {
      salesByPeriod,
      topClickedProducts,
      topProductsByRevenue,
      topCustomers,
      customerGrowth,
      paymentBreakdown,
      couponUsage,
      refundReport,
      orderStatusBreakdown,
      inventorySummary,
      lowStockInventory,
      recentActivity,
    }));
  } catch (error) {
    console.error("Analytics API error:", error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}

