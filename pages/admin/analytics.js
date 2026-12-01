import Head from 'next/head';
import { useState } from 'react';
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
import useApi from '@/components/admin/lists/useApi';
import { TrendingUp, ShoppingCart, Users, Percent, Download, AlertCircle, RefreshCw } from 'lucide-react';
import { BarChart, Bar, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { exportToCSV } from '@/utils/exportCSV';
import { formatDateTime, formatNumber, formatPrice } from '@/utils/format';

const PERIODS = [
  { id: 'daily', label: 'Daily', span: 'last 30 days' },
  { id: 'monthly', label: 'Monthly', span: 'last 12 months' },
  { id: 'yearly', label: 'Yearly', span: 'last 3 years' },
];

const tooltipStyle = { backgroundColor: '#fff', border: '1px solid rgba(39,41,48,0.12)', borderRadius: 10, boxShadow: '0 12px 32px -16px rgba(39,41,48,0.3)', fontSize: '12px', color: '#272930' };

/** Short money for the chart's side scale: 800, 12k, 1.5M. */
const compact = (v) => (v >= 1_000_000 ? `৳${+(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `৳${+(v / 1000).toFixed(1)}k` : `৳${v}`);

function ExportButton({ filename, rows }) {
  return (
    <AdminBtn variant="ghost" onClick={() => exportToCSV(filename, rows)} disabled={!rows.length} className="!px-3 !py-1.5">
      <Download size={12} strokeWidth={1.75} aria-hidden="true" />
      Export CSV
    </AdminBtn>
  );
}

function Section({ title, note, action, children }) {
  return (
    <div className="mt-8 min-w-0 overflow-hidden">
      <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div>
          <SectionTitle>{title}</SectionTitle>
          {note && <p className="-mt-2 mb-3 text-[11px] text-black/45">{note}</p>}
        </div>
        {action && <div className="mb-4">{action}</div>}
      </div>
      {children}
    </div>
  );
}

const Empty = ({ children }) => <AdminCard><p className="text-[12px] text-black/50">{children}</p></AdminCard>;

export default function AnalyticsPage() {
  const { data, error, isLoading, reload } = useApi('/api/admin/analytics');
  const [period, setPeriod] = useState('monthly');

  if (error && !data) {
    return (
      <div className="space-y-3 text-center">
        <LoadError message={error} />
        <AdminBtn variant="ghost" onClick={reload}>Try again</AdminBtn>
      </div>
    );
  }
  if (!data) return <AdminLoading variant="analytics" />;

  const {
    salesByPeriod, topClickedProducts, topProductsByRevenue, topCustomers, paymentBreakdown, couponUsage,
    refundReport, orderStatusBreakdown, inventorySummary, lowStockInventory, lowStockTotal, recentActivity,
  } = data;
  const span = PERIODS.find((p) => p.id === period).span;
  const salesData = salesByPeriod[period] || [];

  // Every figure in the cards and charts below follows the chosen period.
  const totalRevenue = salesData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = salesData.reduce((sum, d) => sum + d.orders, 0);
  const newCustomers = salesData.reduce((sum, d) => sum + d.newCustomers, 0);
  const discounts = salesData.reduce((sum, d) => sum + d.discounts, 0);
  const totalStatusOrders = Object.values(orderStatusBreakdown).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <AdminPageHeader
        title="Analytics & Reports"
        subtitle="Sales, customers, inventory, and payment performance"
        action={
          <AdminBtn variant="ghost" onClick={reload} loading={isLoading}>
            {!isLoading && <RefreshCw size={13} aria-hidden="true" />} Refresh
          </AdminBtn>
        }
      />
      <p className="-mt-2 mb-4 text-[11px] text-black/45">
        Updated {formatDateTime(data.generatedAt)}. Sales do not include cancelled, returned or unpaid orders. Days and months follow Bangladesh time.
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Report period">
        <div className="flex flex-wrap border border-ink/20">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={period === p.id}
              onClick={() => setPeriod(p.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold transition ${period === p.id ? 'bg-black text-white' : 'text-black hover:bg-black/5'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-black/55">Showing the {span}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue" value={formatPrice(totalRevenue)} icon={TrendingUp} note={span} />
        <StatCard label="Orders" value={formatNumber(totalOrders)} icon={ShoppingCart} note={span} />
        <StatCard label="New Customers" value={formatNumber(newCustomers)} icon={Users} note={`${span}: sign-ups and first-time guests`} />
        <StatCard label="Discounts Given" value={formatPrice(discounts)} icon={Percent} note={`${span}: coupons on these orders`} />
      </div>

      <Section
        title="Sales Overview"
        action={
          <ExportButton
            filename={`medbidsolutions-sales-${period}`}
            rows={salesData.map((d) => ({ Period: d.label, Revenue: d.revenue, Orders: d.orders, Discounts: d.discounts, 'New customers': d.newCustomers }))}
          />
        }
      >
        <AdminCard>
          <div className="mb-3 flex items-center gap-2 text-[11px] text-black/50">
            <AlertCircle size={12} strokeWidth={1.75} aria-hidden="true" />
            The latest period (in yellow) is not finished yet, so its figures can still change.
          </div>
          {totalOrders === 0 ? (
            <p className="py-16 text-center text-[13px] text-black/50">No sales in the {span}.</p>
          ) : (
            <div className="h-[280px] w-full" role="img" aria-label={`Revenue for the ${span}`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#272930" strokeOpacity={0.08} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} dy={10} interval="preserveStartEnd" minTickGap={14} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} tickFormatter={compact} />
                  <Tooltip
                    cursor={{ fill: '#272930', opacity: 0.05 }}
                    contentStyle={tooltipStyle}
                    formatter={(value, name, props) => [
                      `${formatPrice(value)} · ${props.payload.orders} order${props.payload.orders === 1 ? '' : 's'}${props.payload.provisional ? ' (not finished)' : ''}`,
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
          )}
        </AdminCard>
      </Section>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <SectionTitle>Top 5 Viewed Products</SectionTitle>
          {topClickedProducts.length === 0 ? (
            <Empty>No product page has been opened yet.</Empty>
          ) : (
            <AdminCard>
              <div className="space-y-4">
                {topClickedProducts.map((t) => (
                  <div key={t.name}>
                    <div className="mb-1.5 flex items-start justify-between gap-2 sm:items-center">
                      <p className="flex-1 truncate text-[12px] text-black" title={t.name}>{t.name}</p>
                      <p className="shrink-0 text-[11px] text-black/50">{formatNumber(t.clicks)} views</p>
                    </div>
                    <div className="h-1.5 w-full bg-black/8">
                      <div className="h-full bg-ink" style={{ width: `${t.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </AdminCard>
          )}
          <p className="mt-2 text-[11px] text-black/45">All time. A view is counted each time a product page is opened.</p>
        </div>

        <div className="min-w-0">
          <SectionTitle>Top Products by Revenue</SectionTitle>
          {topProductsByRevenue.length === 0 ? (
            <Empty>Products appear here after their first sale.</Empty>
          ) : (
            <AdminCard>
              <div className="space-y-4">
                {topProductsByRevenue.map((p, i) => (
                  <div key={`${i}-${p.name}`}>
                    <div className="mb-1 flex items-start justify-between gap-2 sm:items-center">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 font-display text-base text-black/25">0{i + 1}</span>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-bold text-black" title={p.name}>{p.name}</p>
                          <p className="text-[10px] text-black/50">{formatNumber(p.units)} unit{p.units === 1 ? '' : 's'} sold</p>
                        </div>
                      </div>
                      <p className="shrink-0 text-[12px] font-bold text-black">{formatPrice(p.revenue)}</p>
                    </div>
                    <div className="h-1 w-full bg-black/8">
                      <div className="h-full border-t border-black/20 bg-signal" style={{ width: `${p.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </AdminCard>
          )}
          <p className="mt-2 text-[11px] text-black/45">All time. Product prices only, before discounts and delivery.</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle>Top Customers</SectionTitle>
            <div className="mb-4">
              <ExportButton
                filename="medbidsolutions-top-customers"
                rows={topCustomers.map((c) => ({ Name: c.name, Contact: c.contact, Type: c.guest ? 'Guest' : 'Registered', Orders: c.orders, 'Total Spent': c.totalSpent }))}
              />
            </div>
          </div>
          {topCustomers.length === 0 ? (
            <Empty>No customer has bought anything yet.</Empty>
          ) : (
            <AdminTable headers={['Customer', 'Orders', 'Total Spent']}>
              {topCustomers.map((c, i) => (
                <tr key={`${i}-${c.contact}`} className="hover:bg-black/[0.02]">
                  <Td>
                    <p className="font-bold text-black">{c.name}{c.guest && <span className="ml-2 text-[10px] font-semibold text-ochre">Guest</span>}</p>
                    {c.contact && <p className="text-[11px] text-black/50">{c.contact}</p>}
                  </Td>
                  <Td>{formatNumber(c.orders)}</Td>
                  <Td className="font-mono font-bold">{formatPrice(c.totalSpent)}</Td>
                </tr>
              ))}
            </AdminTable>
          )}
          <p className="mt-2 text-[11px] text-black/45">All time. The same figures as Customers, sorted by spending.</p>
        </div>

        <div className="min-w-0">
          <SectionTitle>Customer Growth</SectionTitle>
          <AdminCard>
            <div className="h-[220px] w-full" role="img" aria-label={`New customers for the ${span}`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#272930" strokeOpacity={0.08} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} dy={10} interval="preserveStartEnd" minTickGap={14} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#272930', opacity: 0.5 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value, name, props) => [`${value} new customer${value === 1 ? '' : 's'}${props.payload.provisional ? ' (not finished)' : ''}`, '']} />
                  <Line type="monotone" dataKey="newCustomers" stroke="#272930" strokeWidth={2} dot={{ r: 3, fill: '#272930' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </AdminCard>
          <p className="mt-2 text-[11px] text-black/45">New sign-ups, plus guests in the month of their first order.</p>
        </div>
      </div>

      <Section
        title="Payment Method Breakdown"
        note="All time, sales only. The bar is each method’s share of revenue."
        action={<ExportButton filename="medbidsolutions-payment-breakdown" rows={paymentBreakdown.map((p) => ({ Method: p.method, Orders: p.orders, Revenue: p.revenue, 'Share %': p.percent }))} />}
      >
        {paymentBreakdown.length === 0 ? (
          <Empty>No sales yet.</Empty>
        ) : (
          <AdminCard>
            <div className="space-y-4">
              {paymentBreakdown.map((p) => (
                <div key={p.method}>
                  <div className="mb-1.5 flex items-start justify-between gap-2 sm:items-center">
                    <p className="text-[12px] font-bold text-black">{p.method}</p>
                    <p className="text-right text-[11px] text-black/50">{formatNumber(p.orders)} orders · {formatPrice(p.revenue)} · {p.percent}%</p>
                  </div>
                  <div className="h-2 w-full bg-black/8">
                    <div className="h-full bg-ink" style={{ width: `${p.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        )}
      </Section>

      <Section
        title="Coupon Usage"
        note={couponUsage.total > couponUsage.items.length ? `The ${couponUsage.items.length} most used of ${couponUsage.total} coupons. “Used” is the same count as on Coupons; the discount is only on orders that were not cancelled or returned.` : '“Used” is the same count as on Coupons; the discount is only on orders that were not cancelled or returned.'}
        action={<ExportButton filename="medbidsolutions-coupon-usage" rows={couponUsage.items.map((c) => ({ Code: c.code, Type: c.type, Value: c.value, 'Times Used': c.timesUsed, 'Discount Given': c.totalDiscount, Status: c.status }))} />}
      >
        {couponUsage.items.length === 0 ? (
          <Empty>No coupons yet.</Empty>
        ) : (
          <AdminTable headers={['Code', 'Discount', 'Used', 'Discount Given', 'Status']}>
            {couponUsage.items.map((c) => (
              <tr key={c.code} className="hover:bg-black/[0.02]">
                <Td className="font-mono font-bold">{c.code}</Td>
                <Td>{c.type === 'Percentage' ? `${c.value}%` : formatPrice(c.value)}</Td>
                <Td>{formatNumber(c.timesUsed)}</Td>
                <Td className="font-mono">{formatPrice(c.totalDiscount)}</Td>
                <Td><StatusBadge status={c.status} /></Td>
              </tr>
            ))}
          </AdminTable>
        )}
      </Section>

      <Section title="Order Status Breakdown" note={`All ${formatNumber(totalStatusOrders)} orders. “Processing” includes new orders waiting to be confirmed.`}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(orderStatusBreakdown).map(([status, count]) => (
            <AdminCard key={status} className="text-center">
              <p className="font-display text-2xl font-extrabold text-black">{formatNumber(count)}</p>
              <div className="mt-2"><StatusBadge status={status} /></div>
            </AdminCard>
          ))}
        </div>
      </Section>

      <Section
        title="Refund Report"
        note="Return requests, newest first."
        action={
          <ExportButton
            filename="medbidsolutions-refunds"
            rows={refundReport.items.map((r) => ({ 'Order ID': r.orderId, Customer: r.customer, Amount: r.amount, Method: r.method, Reason: r.reason, Status: r.status, Date: formatDateTime(r.at) }))}
          />
        }
      >
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Return Requests" value={formatNumber(refundReport.total)} />
          <StatCard label="Waiting for Review" value={formatNumber(refundReport.pending)} />
          <StatCard label="Refunded / Credited" value={formatPrice(refundReport.paidOutAmount)} note={`${formatNumber(refundReport.paidOutCount)} request${refundReport.paidOutCount === 1 ? '' : 's'}`} />
        </div>
        {refundReport.items.length === 0 ? (
          <Empty>No return requests yet.</Empty>
        ) : (
          <AdminTable headers={['Order ID', 'Customer', 'Amount', 'Method', 'Reason', 'Status', 'Requested']}>
            {refundReport.items.map((r) => (
              <tr key={r.id} className="hover:bg-black/[0.02]">
                <Td className="font-mono font-bold">{r.orderId}</Td>
                <Td>{r.customer}</Td>
                <Td className="font-mono">{r.amount > 0 ? formatPrice(r.amount) : '—'}</Td>
                <Td className="text-black/60">{r.method}</Td>
                <Td className="max-w-[16rem] truncate text-black/60" title={r.reason}>{r.reason}</Td>
                <Td><StatusBadge status={r.status} /></Td>
                <Td className="whitespace-nowrap text-black/50">{formatDateTime(r.at)}</Td>
              </tr>
            ))}
          </AdminTable>
        )}
      </Section>

      <Section
        title="Inventory Report"
        note="Counted by size. Alerts are for products on sale; the threshold is set in Settings."
        action={<ExportButton filename="medbidsolutions-inventory" rows={lowStockInventory.map((i) => ({ Product: i.name, Size: i.size, SKU: i.sku, Quantity: i.quantity, Threshold: i.threshold, Status: i.status }))} />}
      >
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total SKUs" value={formatNumber(inventorySummary.totalSkus)} />
          <StatCard label="Total Units in Stock" value={formatNumber(inventorySummary.totalUnits)} />
          <StatCard label="Low Stock" value={formatNumber(inventorySummary.lowStockCount)} />
          <StatCard label="Out of Stock" value={formatNumber(inventorySummary.outOfStockCount)} />
        </div>
        {lowStockInventory.length === 0 ? (
          <Empty>Everything is well stocked.</Empty>
        ) : (
          <>
            <AdminTable headers={['Product', 'SKU', 'Quantity Remaining', 'Reorder Threshold', 'Status']}>
              {lowStockInventory.map((i) => (
                <tr key={i.sku} className="hover:bg-black/[0.02]">
                  <Td className="font-bold">{i.name}{i.size && <span className="font-normal text-black/50"> · {i.size}</span>}</Td>
                  <Td className="font-mono text-black/60">{i.sku}</Td>
                  <Td className="font-mono">{formatNumber(i.quantity)}</Td>
                  <Td className="font-mono text-black/50">{formatNumber(i.threshold)}</Td>
                  <Td><StatusBadge status={i.status === 'out-of-stock' ? 'Sold Out' : 'Pending'}>{i.status === 'out-of-stock' ? 'Out of stock' : 'Low stock'}</StatusBadge></Td>
                </tr>
              ))}
            </AdminTable>
            {lowStockTotal > lowStockInventory.length && <p className="mt-2 text-[11px] text-black/45">Showing {lowStockInventory.length} of {lowStockTotal}, lowest first.</p>}
          </>
        )}
      </Section>

      {recentActivity && (
        <Section title="Recent Activity" note="The latest changes made by admins.">
          {recentActivity.length === 0 ? (
            <Empty>No activity yet.</Empty>
          ) : (
            <AdminCard className="divide-y divide-black/10 !p-0">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex flex-col items-start justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold text-black">{a.event}</p>
                    <p className="break-words text-[11px] text-black/50">{a.detail}</p>
                  </div>
                  <p className="shrink-0 text-[10px] text-black/40 sm:ml-4">{formatDateTime(a.at)}</p>
                </div>
              ))}
            </AdminCard>
          )}
        </Section>
      )}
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

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
