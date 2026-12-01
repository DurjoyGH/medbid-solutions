// pages/api/admin/dashboard/index.js — the Dashboard's figures.
import { adminRoute } from '@/lib/api/adminRoute';
import { canSeeCustomerNames } from '@/lib/admin/privacy';
import { inventoryReport, monthComparison, pendingOrderCount, recentOrders, topProducts } from '@/lib/admin/reports';
import { getSettings } from '@/lib/settings/server';

const LOW_STOCK_SHOWN = 6;

export default adminRoute('Dashboard', {
  async GET(req, res, session) {
    const { ordersShipping } = await getSettings();
    const [month, pending, orders, best, stock] = await Promise.all([
      monthComparison(),
      pendingOrderCount(),
      recentOrders({ limit: 6, showNames: canSeeCustomerNames(session.user) }),
      topProducts({ by: 'units', limit: 5 }),
      inventoryReport(ordersShipping.lowStockThreshold),
    ]);

    return res.status(200).json({
      dashboardKpis: {
        totalRevenue: month.revenue,
        revenueChangePct: month.revenueChangePct,
        totalOrders: month.orders,
        ordersChangePct: month.ordersChangePct,
        pendingOrders: pending,
        // The same count as "Low" plus "Out of stock" in Analytics > Inventory Report.
        lowStockCount: stock.alerts.length,
      },
      recentOrders: orders,
      bestSellingProducts: best,
      lowStockProducts: stock.alerts.slice(0, LOW_STOCK_SHOWN),
    });
  },
});
