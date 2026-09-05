// data/admin/dashboardData.js
// Mock data for the admin Dashboard (Step 1 — Frontend). Real KPIs/recent
// orders will come from aggregating Order/Product data in Step 2/3
// (FR-021: revenue, best-sellers, pending/cancelled orders, inventory).

import { products } from '@/data/products/productsData';

export const dashboardKpis = {
  totalRevenue: 486250,
  revenueChangePct: 12.4,
  totalOrders: 214,
  ordersChangePct: 8.1,
  pendingOrders: 17,
  lowStockCount: products.filter((p) => p.stock === 'low-stock' || p.stock === 'out-of-stock').length,
};

export const recentOrders = [
  { orderId: 'ORD-260892', customerName: 'Tahmid Rahman', total: 6500, status: 'Processing', paymentMethod: 'Cash on Delivery', createdAt: '2026-09-02T10:15:00Z' },
  { orderId: 'ORD-260891', customerName: 'Farhana Akter', total: 3400, status: 'Shipped', paymentMethod: 'bKash', createdAt: '2026-09-02T08:40:00Z' },
  { orderId: 'ORD-260890', customerName: 'Imran Hossain', total: 15500, status: 'Delivered', paymentMethod: 'Card', createdAt: '2026-09-01T19:05:00Z' },
  { orderId: 'ORD-260889', customerName: 'Nusrat Jahan', total: 2100, status: 'Processing', paymentMethod: 'Cash on Delivery', createdAt: '2026-09-01T16:22:00Z' },
  { orderId: 'ORD-260888', customerName: 'Rafiul Karim', total: 9200, status: 'Cancelled', paymentMethod: 'Nagad', createdAt: '2026-09-01T11:50:00Z' },
  { orderId: 'ORD-260887', customerName: 'Sadia Islam', total: 1800, status: 'Delivered', paymentMethod: 'Rocket', createdAt: '2026-08-31T14:10:00Z' },
];

export const bestSellingProducts = products
  .filter((p) => p.isBestSeller)
  .slice(0, 5)
  .map((p, i) => ({
    ...p,
    unitsSold: [142, 118, 97, 84, 76][i] || 50,
  }));

export const lowStockProducts = products.filter(
  (p) => p.stock === 'low-stock' || p.stock === 'out-of-stock'
);
