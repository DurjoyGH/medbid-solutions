// pages/api/admin/analytics/index.js — Analytics & Reports. The figures come from
// lib/admin/reports.js, shared with the Dashboard.
import { adminRoute } from '@/lib/api/adminRoute';
import { limitAnalytics } from '@/lib/admin/privacy';
import {
  couponReport, inventoryReport, orderStatusBreakdown, paymentBreakdown, recentActivity, refundReport, salesSeries, topClicked, topCustomers, topProducts,
} from '@/lib/admin/reports';
import { getSettings } from '@/lib/settings/server';

export default adminRoute('Analytics & Reports', {
  async GET(req, res, session) {
    const { ordersShipping } = await getSettings();
    const mayReadLog = session.user.permissions.includes('Audit Logs');

    const [sales, clicked, byRevenue, customers, payments, coupons, refunds, statuses, stock, activity] = await Promise.all([
      salesSeries(),
      topClicked(5),
      topProducts({ by: 'revenue', limit: 5 }),
      topCustomers(6),
      paymentBreakdown(),
      couponReport(20),
      refundReport(20),
      orderStatusBreakdown(),
      inventoryReport(ordersShipping.lowStockThreshold),
      mayReadLog ? recentActivity(8) : Promise.resolve(null),
    ]);

    const top = Math.max(...byRevenue.map((p) => p.revenue), 1);
    return res.status(200).json(limitAnalytics(session.user, {
      generatedAt: new Date().toISOString(),
      salesByPeriod: sales,
      topClickedProducts: clicked,
      topProductsByRevenue: byRevenue.map((p) => ({ name: p.name, units: p.units, revenue: p.revenue, percent: Math.round((p.revenue / top) * 100) })),
      topCustomers: customers,
      paymentBreakdown: payments,
      couponUsage: coupons,
      refundReport: refunds,
      orderStatusBreakdown: statuses,
      inventorySummary: stock.summary,
      lowStockInventory: stock.alerts.slice(0, 10),
      lowStockTotal: stock.alerts.length,
      recentActivity: activity,
    }));
  },
});
