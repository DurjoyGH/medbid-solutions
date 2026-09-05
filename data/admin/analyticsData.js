// data/admin/analyticsData.js
// Mock analytics data (Step 1 — Frontend). Real reports will aggregate
// Order/Product/Coupon/Payment data in Step 2/3. Covers every report type
// FR-021 explicitly lists: daily/monthly/yearly sales, best-selling
// products, top customers, revenue, pending/cancelled orders, refund
// reports, inventory reports, coupon usage, payment reports, customer
// growth — several of which (top customers, coupon usage, payment
// breakdown, refund report, inventory report, customer growth) had no
// report at all in the previous version of this page.

import { products } from '@/data/products/productsData';

// ---------------- Sales (daily / monthly / yearly) ----------------
// FR-021 alt flow: "the dashboard clearly marks the latest data point as
// provisional" if the event stream for a very recent period hasn't fully
// processed yet — the last entry in each period is flagged `provisional`.
function buildDaily() {
  const days = ['Aug 27', 'Aug 28', 'Aug 29', 'Aug 30', 'Aug 31', 'Sep 1', 'Sep 2'];
  const revenue = [38200, 41500, 29800, 52100, 47600, 61200, 18400];
  const orders = [18, 21, 14, 24, 22, 27, 9];
  return days.map((label, i) => ({
    label, revenue: revenue[i], orders: orders[i], provisional: i === days.length - 1,
  }));
}

function buildMonthly() {
  const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
  const revenue = [312000, 298500, 356800, 401200, 458900, 42600];
  const orders = [142, 138, 156, 178, 198, 21];
  return months.map((label, i) => ({
    label, revenue: revenue[i], orders: orders[i], provisional: i === months.length - 1,
  }));
}

function buildYearly() {
  const years = ['2024', '2025', '2026'];
  const revenue = [1820000, 3145000, 2286500];
  const orders = [820, 1390, 1024];
  return years.map((label, i) => ({
    label, revenue: revenue[i], orders: orders[i], provisional: i === years.length - 1,
  }));
}

export const salesByPeriod = {
  daily: buildDaily(),
  monthly: buildMonthly(),
  yearly: buildYearly(),
};

// ---------------- Top clicked products (Product.clicks field) ----------------
export const topClickedProducts = products
  .map((p) => ({ ...p, clicks: undefined }))
  .slice(0, 8)
  .map((p, i) => ({ name: p.name, clicks: [842, 715, 690, 588, 511, 470, 402, 355][i] }))
  .map((p, i, arr) => {
    const max = Math.max(...arr.map((x) => x.clicks));
    return { ...p, percent: Math.round((p.clicks / max) * 100) };
  })
  .slice(0, 5);

// ---------------- Top products by revenue ----------------
export const topProductsByRevenue = products
  .filter((p) => p.isBestSeller)
  .slice(0, 5)
  .map((p, i) => {
    const units = [142, 118, 97, 84, 76][i] || 40;
    return { name: p.name, units, revenue: units * (p.salePrice ?? p.price) };
  })
  .sort((a, b) => b.revenue - a.revenue)
  .map((p, i, arr) => {
    const max = Math.max(...arr.map((x) => x.revenue));
    return { ...p, percent: Math.round((p.revenue / max) * 100) };
  });

// ---------------- Top customers ----------------
export const topCustomers = [
  { name: 'Tahmid Rahman', email: 'tahmid.rahman@email.com', orders: 14, totalSpent: 68400 },
  { name: 'Farhana Akter', email: 'farhana.akter@email.com', orders: 11, totalSpent: 52100 },
  { name: 'Imran Hossain', email: 'imran.hossain@email.com', orders: 9, totalSpent: 47800 },
  { name: 'Nusrat Jahan', email: 'nusrat.jahan@email.com', orders: 8, totalSpent: 39250 },
  { name: 'Rafiul Karim', email: 'rafiul.karim@email.com', orders: 7, totalSpent: 33600 },
  { name: 'Sadia Islam', email: 'sadia.islam@email.com', orders: 6, totalSpent: 28900 },
];

// ---------------- Customer growth (new customers per month) ----------------
export const customerGrowth = [
  { month: 'Apr', newCustomers: 48 },
  { month: 'May', newCustomers: 52 },
  { month: 'Jun', newCustomers: 61 },
  { month: 'Jul', newCustomers: 74 },
  { month: 'Aug', newCustomers: 89 },
  { month: 'Sep', newCustomers: 12, provisional: true },
];

// ---------------- Payment method breakdown (FR-013's six methods) ----------------
export const paymentBreakdown = [
  { method: 'Cash on Delivery', orders: 96, revenue: 218400 },
  { method: 'bKash', orders: 48, revenue: 112600 },
  { method: 'Nagad', orders: 29, revenue: 68200 },
  { method: 'Card', orders: 21, revenue: 58900 },
  { method: 'Rocket', orders: 14, revenue: 21400 },
  { method: 'SSLCommerz', orders: 6, revenue: 6750 },
].map((p, i, arr) => {
  const max = Math.max(...arr.map((x) => x.revenue));
  return { ...p, percent: Math.round((p.revenue / max) * 100) };
});

// ---------------- Coupon usage (FR-015) ----------------
export const couponUsage = [
  { code: 'WELCOME10', type: 'Percentage', value: '10%', timesUsed: 84, totalDiscount: 34200, status: 'Active' },
  { code: 'FREESHIP', type: 'Fixed', value: '৳120', timesUsed: 61, totalDiscount: 7320, status: 'Active' },
  { code: 'EID2026', type: 'Percentage', value: '15%', timesUsed: 47, totalDiscount: 28900, status: 'Active' },
  { code: 'FLASH500', type: 'Fixed', value: '৳500', timesUsed: 19, totalDiscount: 9500, status: 'Inactive' },
  { code: 'NEWUSER', type: 'Percentage', value: '20%', timesUsed: 12, totalDiscount: 6100, status: 'Active' },
];

// ---------------- Refund report (FR-012) ----------------
export const refundReport = [
  { orderId: 'ORD-260841', customer: 'Nabil S.', amount: 5200, method: 'Bank Transfer', reason: 'Item damaged or defective', status: 'Refunded', date: '2026-08-29' },
  { orderId: 'ORD-260812', customer: 'Sajid M.', amount: 2900, method: 'Wallet Payout', reason: 'Wrong item received', status: 'Refunded', date: '2026-08-24' },
  { orderId: 'ORD-260790', customer: 'Rafiul K.', amount: 9200, method: 'Gateway Reversal', reason: "Item doesn't match description", status: 'Pending', date: '2026-08-30' },
  { orderId: 'ORD-260765', customer: 'Farhan A.', amount: 1450, method: 'Store Credit', reason: 'Changed my mind', status: 'Rejected', date: '2026-08-18' },
];

// ---------------- Order status breakdown ----------------
export const orderStatusBreakdown = {
  Processing: 17,
  Shipped: 24,
  Delivered: 162,
  Cancelled: 8,
  Returned: 3,
};

// ---------------- Inventory report ----------------
const LOW_STOCK_THRESHOLD = 15;

export const inventorySummary = {
  totalSkus: products.length,
  totalUnits: products.reduce(
    (sum, p) => sum + p.sizes.reduce((s, sz) => s + (sz.quantity || 0), 0),
    0
  ),
  lowStockCount: products.filter((p) => p.stock === 'low-stock').length,
  outOfStockCount: products.filter((p) => p.stock === 'out-of-stock').length,
};

export const lowStockInventory = products
  .filter((p) => p.stock === 'low-stock' || p.stock === 'out-of-stock')
  .map((p) => ({
    name: p.name,
    sku: p.sku,
    quantity: p.sizes.reduce((s, sz) => s + (sz.quantity || 0), 0),
    threshold: LOW_STOCK_THRESHOLD,
    status: p.stock,
  }));

// ---------------- Recent activity feed ----------------
export const recentActivity = [
  { event: 'Order Delivered', detail: 'ORD-260887 marked as delivered', time: '12m ago' },
  { event: 'Coupon Applied', detail: 'EID2026 used on ORD-260890', time: '38m ago' },
  { event: 'Product Updated', detail: 'Stock adjusted for Wireless Headphones', time: '1h ago' },
  { event: 'Return Requested', detail: 'ORD-260790 — item mismatch', time: '2h ago' },
  { event: 'New Customer', detail: 'Sadia Islam created an account', time: '3h ago' },
];
