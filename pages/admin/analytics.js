import Head from 'next/head';
import { useState, useEffect } from 'react';
import axios from 'axios';
import LoadError from '@/components/admin/LoadError';
import {
  AdminPageHeader,
  AdminCard,
  StatCard,
  StatusBadge,
  AdminTable,
  Td,
  SectionTitle,
  AdminBtn,
  AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import {
  TrendingUp,
  ShoppingCart,
  Users,
  Percent,
  Download,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  salesByPeriod as initialSalesByPeriod,
  topClickedProducts as initialTopClickedProducts,
  topProductsByRevenue as initialTopProductsByRevenue,
  topCustomers as initialTopCustomers,
  customerGrowth as initialCustomerGrowth,
  paymentBreakdown as initialPaymentBreakdown,
  couponUsage as initialCouponUsage,
  refundReport as initialRefundReport,
  orderStatusBreakdown as initialOrderStatusBreakdown,
  inventorySummary as initialInventorySummary,
  lowStockInventory as initialLowStockInventory,
  recentActivity as initialRecentActivity,
} from '@/data/admin/analyticsData';
import { exportToCSV } from '@/utils/exportCSV';

const PERIODS = [
  { id: 'daily', label: 'Daily' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

function ExportButton({ filename, rows }) {
  return (
    <AdminBtn variant="ghost" onClick={() => exportToCSV(filename, rows)} className="!px-3 !py-1.5">
      <Download size={12} strokeWidth={1.75} />
      Export CSV
    </AdminBtn>
  );
}

export default function AnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [period, setPeriod] = useState('monthly');
  const [salesByPeriod, setSalesByPeriod] = useState(initialSalesByPeriod);
  const [topClickedProducts, setTopClickedProducts] = useState(initialTopClickedProducts);
  const [topProductsByRevenue, setTopProductsByRevenue] = useState(initialTopProductsByRevenue);
  const [topCustomers, setTopCustomers] = useState(initialTopCustomers);
  const [customerGrowth, setCustomerGrowth] = useState(initialCustomerGrowth);
  const [paymentBreakdown, setPaymentBreakdown] = useState(initialPaymentBreakdown);
  const [couponUsage, setCouponUsage] = useState(initialCouponUsage);
  const [refundReport, setRefundReport] = useState(initialRefundReport);
  const [orderStatusBreakdown, setOrderStatusBreakdown] = useState(initialOrderStatusBreakdown);
  const [inventorySummary, setInventorySummary] = useState(initialInventorySummary);
  const [lowStockInventory, setLowStockInventory] = useState(initialLowStockInventory);
  const [recentActivity, setRecentActivity] = useState(initialRecentActivity);

  useEffect(() => {
    let isMounted = true;
    axios.get('/api/admin/analytics')
      .then((res) => {
        if (!isMounted || !res.data) return;
        if (res.data.salesByPeriod) setSalesByPeriod(res.data.salesByPeriod);
        if (res.data.topClickedProducts) setTopClickedProducts(res.data.topClickedProducts);
        if (res.data.topProductsByRevenue) setTopProductsByRevenue(res.data.topProductsByRevenue);
        if (res.data.topCustomers) setTopCustomers(res.data.topCustomers);
        if (res.data.customerGrowth) setCustomerGrowth(res.data.customerGrowth);
        if (res.data.paymentBreakdown) setPaymentBreakdown(res.data.paymentBreakdown);
        if (res.data.couponUsage) setCouponUsage(res.data.couponUsage);
        if (res.data.refundReport) setRefundReport(res.data.refundReport);
        if (res.data.orderStatusBreakdown) setOrderStatusBreakdown(res.data.orderStatusBreakdown);
        if (res.data.inventorySummary) setInventorySummary(res.data.inventorySummary);
        if (res.data.lowStockInventory) setLowStockInventory(res.data.lowStockInventory);
        if (res.data.recentActivity) setRecentActivity(res.data.recentActivity);
      })
      .catch((err) => {
        console.error('Analytics data fetch error:', err);
        if (isMounted) setLoadError(err.response?.status === 403 ? 'Your role does not include this page. Use the menu to open one you have access to.' : 'Could not load the data. Please refresh the page.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  if (isLoading) return <AdminLoading variant="analytics" />;
  if (loadError) return <LoadError message={loadError} />;

  const salesData = salesByPeriod[period] || [];

  const totalRevenue = salesData.reduce((sum, d) => sum + (d.revenue || 0), 0);
  const totalOrders = salesData.reduce((sum, d) => sum + (d.orders || 0), 0);
  const totalCustomersThisPeriod = (customerGrowth || []).reduce((s, d) => s + (d.newCustomers || 0), 0);
  const totalCouponSavings = (couponUsage || []).reduce((s, c) => s + (c.totalDiscount || 0), 0);

  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <AdminPageHeader title="Analytics & Reports" subtitle="Sales, customers, inventory, and payment performance" />

      {/* Top-level KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={`Revenue (${period})`} value={`৳${totalRevenue.toLocaleString()}`} icon={TrendingUp} />
        <StatCard label={`Orders (${period})`} value={totalOrders} icon={ShoppingCart} />
        <StatCard label="New Customers" value={totalCustomersThisPeriod} icon={Users} />
        <StatCard label="Coupon Savings Given" value={`৳${totalCouponSavings.toLocaleString()}`} icon={Percent} />
      </div>

      {/* Sales Overview — FR-021 daily/monthly/yearly sales */}
      <div className="mt-8">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <SectionTitle>Sales Overview</SectionTitle>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap border border-ink/20">
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriod(p.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition ${
 period === p.id ? 'bg-black text-white' : 'text-black hover:bg-black/5'
 }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <ExportButton
              filename={`medbidsolutions-sales-${period}`}
              rows={salesData.map((d) => ({ Period: d.label, Revenue: d.revenue, Orders: d.orders }))}
            />
          </div>
        </div>

        <AdminCard>
          <div className="mb-3 flex items-center gap-2 text-[11px] text-black/50">
            <AlertCircle size={12} strokeWidth={1.75} />
            The most recent period is provisional (highlighted in yellow) — figures may still change as orders are finalized.
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#272930" strokeOpacity={0.08} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  cursor={{ fill: '#272930', opacity: 0.05 }}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(39,41,48,0.12)', borderRadius: 10, boxShadow: '0 12px 32px -16px rgba(39,41,48,0.3)', fontSize: '12px', color: '#272930' }}
                  formatter={(value, name, props) => [
                    `৳${value.toLocaleString()}${props.payload.provisional ? ' (provisional)' : ''}`,
                    'Revenue',
                  ]}
                />
                <Bar dataKey="revenue" radius={[2, 2, 0, 0]}>
                  {salesData.map((entry, i) => (
                    <Cell key={i} fill={entry.provisional ? '#FFD400' : '#272930'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      {/* Top clicked + Top revenue products */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionTitle>Top 5 Clicked Products</SectionTitle>
          <AdminCard>
            <div className="space-y-4">
              {topClickedProducts.map((t) => (
                <div key={t.name}>
                  <div className="mb-1.5 flex items-start justify-between gap-2 sm:items-center">
                    <p className="flex-1 truncate text-[12px] text-black" title={t.name}>{t.name}</p>
                    <p className="shrink-0 text-[11px] text-black/50">{t.clicks.toLocaleString()} clicks</p>
                  </div>
                  <div className="h-1.5 w-full bg-black/8">
                    <div className="h-full bg-ink" style={{ width: `${t.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>

        <div>
          <SectionTitle>Top Products by Revenue</SectionTitle>
          <AdminCard>
            <div className="space-y-4">
              {topProductsByRevenue.map((p, i) => (
                <div key={p.name}>
                  <div className="mb-1 flex items-start justify-between gap-2 sm:items-center">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 font-display text-base text-black/25">0{i + 1}</span>
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold text-black" title={p.name}>{p.name}</p>
                        <p className="text-[10px] text-black/50">{p.units} units sold</p>
                      </div>
                    </div>
                    <p className="shrink-0 text-[12px] font-bold text-black">৳{p.revenue.toLocaleString()}</p>
                  </div>
                  <div className="h-1 w-full bg-black/8">
                    <div className="h-full bg-signal border-t border-black/20" style={{ width: `${p.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      </div>

      {/* Top Customers + Customer Growth — previously entirely missing */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle>Top Customers</SectionTitle>
            <div className="mb-4">
              <ExportButton
                filename="medbidsolutions-top-customers"
                rows={topCustomers.map((c) => ({ Name: c.name, Email: c.email, Orders: c.orders, 'Total Spent': c.totalSpent }))}
              />
            </div>
          </div>
          <AdminTable headers={['Customer', 'Orders', 'Total Spent']}>
            {topCustomers.map((c, i) => (
              <tr key={`${i}-${c.email}`} className="hover:bg-black/[0.02]">
                <Td>
                  <p className="font-bold text-black">{c.name}</p>
                  <p className="text-[11px] text-black/50">{c.email}</p>
                </Td>
                <Td>{c.orders}</Td>
                <Td className="font-mono font-bold">৳{c.totalSpent.toLocaleString()}</Td>
              </tr>
            ))}
          </AdminTable>
        </div>

        <div className="min-w-0">
          <SectionTitle>Customer Growth</SectionTitle>
          <AdminCard>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={customerGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#272930" strokeOpacity={0.08} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(39,41,48,0.12)', borderRadius: 10, boxShadow: '0 12px 32px -16px rgba(39,41,48,0.3)', fontSize: '12px', color: '#272930' }}
                    formatter={(value, name, props) => [
                      `${value} new customers${props.payload.provisional ? ' (provisional)' : ''}`,
                      '',
                    ]}
                  />
                  <Line type="monotone" dataKey="newCustomers" stroke="#272930" strokeWidth={2} dot={{ r: 3, fill: '#272930' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </AdminCard>
        </div>
      </div>

      {/* Payment Reports — previously entirely missing */}
      <div className="mt-8 overflow-hidden">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle>Payment Method Breakdown</SectionTitle>
          <div className="mb-4">
            <ExportButton
              filename="medbidsolutions-payment-breakdown"
              rows={paymentBreakdown.map((p) => ({ Method: p.method, Orders: p.orders, Revenue: p.revenue }))}
            />
          </div>
        </div>
        <AdminCard>
          <div className="space-y-4">
            {paymentBreakdown.map((p) => (
              <div key={p.method}>
                <div className="mb-1.5 flex items-start justify-between gap-2 sm:items-center">
                  <p className="text-[12px] font-bold text-black">{p.method}</p>
                  <p className="text-[11px] text-black/50 text-right">{p.orders} orders · ৳{p.revenue.toLocaleString()}</p>
                </div>
                <div className="h-2 w-full bg-black/8">
                  <div className="h-full bg-ink" style={{ width: `${p.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Coupon Usage — previously entirely missing */}
      <div className="mt-8 overflow-hidden">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle>Coupon Usage</SectionTitle>
          <div className="mb-4">
            <ExportButton
              filename="medbidsolutions-coupon-usage"
              rows={couponUsage.map((c) => ({ Code: c.code, Type: c.type, 'Times Used': c.timesUsed, 'Total Discount': c.totalDiscount, Status: c.status }))}
            />
          </div>
        </div>
        <AdminTable headers={['Code', 'Discount', 'Times Used', 'Total Discount Given', 'Status']}>
          {couponUsage.map((c) => (
            <tr key={c.code} className="hover:bg-black/[0.02]">
              <Td className="font-mono font-bold">{c.code}</Td>
              <Td>{c.value}</Td>
              <Td>{c.timesUsed}</Td>
              <Td className="font-mono">৳{c.totalDiscount.toLocaleString()}</Td>
              <Td><StatusBadge status={c.status} /></Td>
            </tr>
          ))}
        </AdminTable>
      </div>

      {/* Order Status Breakdown (pending/cancelled/etc.) */}
      <div className="mt-8 overflow-hidden">
        <SectionTitle>Order Status Breakdown</SectionTitle>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(orderStatusBreakdown).map(([status, count]) => (
            <AdminCard key={status} className="text-center">
              <p className="font-display font-extrabold text-2xl text-black">{count}</p>
              <div className="mt-2"><StatusBadge status={status} /></div>
            </AdminCard>
          ))}
        </div>
      </div>

      {/* Refund Report — previously entirely missing */}
      <div className="mt-8 overflow-hidden">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle>Refund Report</SectionTitle>
          <div className="mb-4">
            <ExportButton
              filename="medbidsolutions-refunds"
              rows={refundReport.map((r) => ({ 'Order ID': r.orderId, Customer: r.customer, Amount: r.amount, Method: r.method, Reason: r.reason, Status: r.status, Date: r.date }))}
            />
          </div>
        </div>
        <AdminTable headers={['Order ID', 'Customer', 'Amount', 'Method', 'Reason', 'Status', 'Date']}>
          {refundReport.map((r) => (
            <tr key={r.orderId} className="hover:bg-black/[0.02]">
              <Td className="font-mono font-bold">{r.orderId}</Td>
              <Td>{r.customer}</Td>
              <Td className="font-mono">৳{r.amount.toLocaleString()}</Td>
              <Td className="text-black/60">{r.method}</Td>
              <Td className="text-black/60">{r.reason}</Td>
              <Td><StatusBadge status={r.status} /></Td>
              <Td className="whitespace-nowrap text-black/50">{r.date}</Td>
            </tr>
          ))}
        </AdminTable>
      </div>

      {/* Inventory Report — previously entirely missing */}
      <div className="mt-8 overflow-hidden">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle>Inventory Report</SectionTitle>
          <div className="mb-4">
            <ExportButton
              filename="medbidsolutions-inventory"
              rows={lowStockInventory.map((i) => ({ Product: i.name, SKU: i.sku, Quantity: i.quantity, Threshold: i.threshold, Status: i.status }))}
            />
          </div>
        </div>
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total SKUs" value={inventorySummary.totalSkus} />
          <StatCard label="Total Units in Stock" value={inventorySummary.totalUnits.toLocaleString()} />
          <StatCard label="Low Stock" value={inventorySummary.lowStockCount} />
          <StatCard label="Out of Stock" value={inventorySummary.outOfStockCount} />
        </div>
        {lowStockInventory.length === 0 ? (
          <AdminCard><p className="text-[12px] text-black/50">Everything is well stocked.</p></AdminCard>
        ) : (
          <AdminTable headers={['Product', 'SKU', 'Quantity Remaining', 'Reorder Threshold', 'Status']}>
            {lowStockInventory.map((i) => (
              <tr key={i.sku} className="hover:bg-black/[0.02]">
                <Td className="font-bold">{i.name}</Td>
                <Td className="font-mono text-black/60">{i.sku}</Td>
                <Td className="font-mono">{i.quantity}</Td>
                <Td className="font-mono text-black/50">{i.threshold}</Td>
                <Td><StatusBadge status={i.status === 'out-of-stock' ? 'Sold Out' : 'Pending'} /></Td>
              </tr>
            ))}
          </AdminTable>
        )}
      </div>

      {/* Recent Activity */}
      <div className="mt-8 overflow-hidden">
        <SectionTitle>Recent Activity</SectionTitle>
        <AdminCard className="!p-0 divide-y divide-black/10">
          {recentActivity.map((a, i) => (
            <div key={i} className="flex flex-col items-start justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[12px] font-bold text-black">{a.event}</p>
                <p className="text-[11px] text-black/50">{a.detail}</p>
              </div>
              <p className="shrink-0 text-[10px] text-black/40 sm:ml-4">{a.time}</p>
            </div>
          ))}
        </AdminCard>
      </div>
    </>
  );
}

AnalyticsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
