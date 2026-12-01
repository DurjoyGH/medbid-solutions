// pages/admin/index.js
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import {
  AdminPageHeader,
  AdminCard,
  StatCard,
  StatusBadge,
  AdminTable,
  Td,
  SectionTitle,
  AdminLoading,
  AdminBtn,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { TrendingUp, ShoppingBag, Clock, AlertTriangle, Plus, Percent, ImageOff, Image as ImageIcon } from 'lucide-react';
import { useSession } from 'next-auth/react';
import LoadError from '@/components/admin/LoadError';
import useApi from '@/components/admin/lists/useApi';
import { formatDateTime, formatNumber, formatPrice } from '@/utils/format';

// Each shortcut is shown only to roles that may open its page.
const quickLinks = [
  { label: 'Add Product', href: '/admin/products?action=new', icon: Plus, permission: 'Products' },
  { label: 'View Orders', href: '/admin/orders', icon: ShoppingBag, permission: 'Orders' },
  { label: 'Create Coupon', href: '/admin/discounts?action=new', icon: Percent, permission: 'Coupons & Discounts' },
  { label: 'Edit Homepage', href: '/admin/homepage', icon: ImageIcon, permission: 'Homepage & Banners' },
];

/** "+12.4%" or "-3%"; nothing when there is no earlier figure to compare with. */
const change = (pct) => (pct === null || pct === undefined ? undefined : `${pct > 0 ? '+' : ''}${pct}%`);

export default function AdminDashboard() {
  const { data, error, reload } = useApi('/api/admin/dashboard');
  const { data: session } = useSession();
  const permissions = session?.user?.permissions || [];

  if (error && !data) {
    return (
      <div className="space-y-3 text-center">
        <LoadError message={error} />
        <AdminBtn variant="ghost" onClick={reload}>Try again</AdminBtn>
      </div>
    );
  }
  if (!data) return <AdminLoading variant="dashboard" />;

  const { dashboardKpis, recentOrders, bestSellingProducts, lowStockProducts } = data;
  const links = quickLinks.filter((link) => permissions.includes(link.permission));

  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <AdminPageHeader title="Dashboard" subtitle="Overview" />

      {/* Sales do not include cancelled, returned or unpaid orders — the same rule as Analytics and Customers. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Month Revenue"
          value={formatPrice(dashboardKpis.totalRevenue)}
          icon={TrendingUp}
          delta={change(dashboardKpis.revenueChangePct)}
          note="Compared with the same days of last month"
        />
        <StatCard
          label="Month Orders"
          value={formatNumber(dashboardKpis.totalOrders)}
          icon={ShoppingBag}
          delta={change(dashboardKpis.ordersChangePct)}
          note="Compared with the same days of last month"
        />
        <StatCard label="Pending Orders" value={formatNumber(dashboardKpis.pendingOrders)} icon={Clock} note="Waiting to be confirmed or shipped" />
        <StatCard label="Low Stock Alerts" value={formatNumber(dashboardKpis.lowStockCount)} icon={AlertTriangle} note="Sizes low or out of stock" />
      </div>

      {links.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                href={link.href}
                className="flex flex-col items-center justify-center gap-2 border border-ink/20 bg-white py-5 text-center transition hover:bg-ink hover:text-white"
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-xs font-semibold">{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-8">
        <div>
          <SectionTitle>Recent Orders</SectionTitle>
          {recentOrders.length === 0 ? (
            <AdminCard><p className="text-[12px] text-black/50">No orders yet.</p></AdminCard>
          ) : (
            <AdminTable headers={['Order ID', 'Customer', 'Payment', 'Status', 'Placed', 'Total']}>
              {recentOrders.map((order) => (
                <tr key={order.orderId} className="transition hover:bg-black/[0.02]">
                  <Td className="font-mono font-bold text-black">{order.orderId}</Td>
                  <Td>{order.customerName}</Td>
                  <Td className="whitespace-nowrap text-black/60">{order.paymentMethod}</Td>
                  <Td><StatusBadge status={order.status} /></Td>
                  <Td className="whitespace-nowrap text-black/60">{formatDateTime(order.createdAt)}</Td>
                  <Td className="whitespace-nowrap text-right font-mono font-bold">{formatPrice(order.total)}</Td>
                </tr>
              ))}
            </AdminTable>
          )}
          <div className="mt-3 text-right">
            <Link href="/admin/orders" className="text-[13px] font-semibold text-black underline hover:text-ochre">
              View All Orders →
            </Link>
          </div>
        </div>

      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <SectionTitle>Best Selling Products</SectionTitle>
            {bestSellingProducts.length === 0 ? (
              <AdminCard><p className="text-[12px] text-black/50">Best sellers appear here after the first sale.</p></AdminCard>
            ) : (
              <AdminCard className="divide-y divide-black/10 !p-0">
                {bestSellingProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3 p-3.5">
                    <div className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center overflow-hidden border border-ink/20 bg-mist">
                      {product.image ? <Image src={product.image} alt="" fill sizes="44px" className="object-cover" /> : <ImageOff size={14} aria-hidden="true" className="text-black/25" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-bold text-black" title={product.name}>{product.name}</p>
                      <p className="font-mono text-[11px] text-black/50">{formatNumber(product.units)} sold</p>
                    </div>
                  </div>
                ))}
              </AdminCard>
            )}
            <p className="mt-2 text-[11px] text-black/45">All time, from orders that were not cancelled or returned.</p>
          </div>

          <div>
            <SectionTitle>Low Stock Alerts</SectionTitle>
            {lowStockProducts.length === 0 ? (
              <AdminCard>
                <p className="text-[12px] text-black/50">Everything is well stocked.</p>
              </AdminCard>
            ) : (
              <AdminCard className="divide-y divide-black/10 !p-0">
                {lowStockProducts.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between gap-3 p-3.5">
                    <p className="min-w-0 truncate text-[12px] font-bold text-black" title={item.name}>
                      {item.name}
                      {item.size && <span className="font-normal text-black/50"> · {item.size}</span>}
                    </p>
                    <span className={`flex-shrink-0 font-mono text-[11px] font-bold ${item.quantity === 0 ? 'text-danger' : 'text-ochre'}`}>
                      {item.quantity === 0 ? 'Out of stock' : `${item.quantity} left`}
                    </span>
                  </div>
                ))}
              </AdminCard>
            )}
            {dashboardKpis.lowStockCount > lowStockProducts.length && (
              <p className="mt-2 text-[11px] text-black/45">Showing {lowStockProducts.length} of {dashboardKpis.lowStockCount}, lowest first.</p>
            )}
            <div className="mt-3 text-right">
              <Link href="/admin/products" className="text-[13px] font-semibold text-black underline hover:text-ochre">
                Manage Inventory →
              </Link>
            </div>
          </div>
      </div>
    </>
  );
}

AdminDashboard.getLayout = (page) => (
  <RequireAdmin>
    <AdminLayout>{page}</AdminLayout>
  </RequireAdmin>
);

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
