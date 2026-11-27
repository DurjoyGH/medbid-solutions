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
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  AlertTriangle,
  Plus,
  Percent,
  Image as ImageIcon,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import LoadError from '@/components/admin/LoadError';
import { dashboardKpis as initialKpis, recentOrders as initialOrders, bestSellingProducts as initialBestSellers, lowStockProducts as initialLowStock } from '@/data/admin/dashboardData';

const quickLinks = [
  { label: 'Add Product', href: '/admin/products?action=new', icon: Plus },
  { label: 'View Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Create Coupon', href: '/admin/discounts?action=new', icon: Percent },
  { label: 'Edit Homepage', href: '/admin/homepage', icon: ImageIcon },
];

function formatDate(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [dashboardKpis, setDashboardKpis] = useState(initialKpis);
  const [recentOrders, setRecentOrders] = useState(initialOrders);
  const [bestSellingProducts, setBestSellingProducts] = useState(initialBestSellers);
  const [lowStockProducts, setLowStockProducts] = useState(initialLowStock);

  useEffect(() => {
    let isMounted = true;
    axios.get('/api/admin/dashboard')
      .then((res) => {
        if (!isMounted || !res.data) return;
        if (res.data.dashboardKpis) setDashboardKpis(res.data.dashboardKpis);
        if (res.data.recentOrders) setRecentOrders(res.data.recentOrders);
        if (res.data.bestSellingProducts) setBestSellingProducts(res.data.bestSellingProducts);
        if (res.data.lowStockProducts) setLowStockProducts(res.data.lowStockProducts);
      })
      .catch((err) => {
        console.error('Dashboard data fetch error:', err);
        if (isMounted) setLoadError(err.response?.status === 403 ? 'Your role does not include this page. Use the menu to open one you have access to.' : 'Could not load the data. Please refresh the page.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  if (isLoading) return <AdminLoading variant="dashboard" />;
  if (loadError) return <LoadError message={loadError} />;
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <AdminPageHeader title="Dashboard" subtitle="Overview" />

      {/* KPI Row — FR-021 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue (This Month)"
          value={`৳${dashboardKpis.totalRevenue.toLocaleString()}`}
          icon={TrendingUp}
          delta={`+${dashboardKpis.revenueChangePct}%`}
        />
        <StatCard
          label="Orders (This Month)"
          value={dashboardKpis.totalOrders}
          icon={ShoppingBag}
          delta={`+${dashboardKpis.ordersChangePct}%`}
        />
        <StatCard
          label="Pending Orders"
          value={dashboardKpis.pendingOrders}
          icon={Clock}
        />
        <StatCard
          label="Low Stock Alerts"
          value={dashboardKpis.lowStockCount}
          icon={AlertTriangle}
        />
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.label}
              href={link.href}
              className="flex flex-col items-center justify-center gap-2 border border-ink/20 bg-white py-5 text-center transition hover:bg-ink hover:text-white"
            >
              <Icon size={18} strokeWidth={1.75} />
              <span className="text-xs font-semibold">{link.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders — FR-020 */}
        <div className="lg:col-span-2">
          <SectionTitle>Recent Orders</SectionTitle>
          <AdminTable headers={['Order ID', 'Customer', 'Payment', 'Status', 'Date', 'Total']}>
            {recentOrders.map((order) => (
              <tr key={order.orderId} className="transition hover:bg-black/[0.02]">
                <Td className="font-mono font-bold text-black">{order.orderId}</Td>
                <Td>{order.customerName}</Td>
                <Td className="text-black/60">{order.paymentMethod}</Td>
                <Td><StatusBadge status={order.status} /></Td>
                <Td className="whitespace-nowrap text-black/60">{formatDate(order.createdAt)}</Td>
                <Td className="text-right font-mono font-bold">৳{order.total.toLocaleString()}</Td>
              </tr>
            ))}
          </AdminTable>
          <div className="mt-3 text-right">
            <Link href="/admin/orders" className="text-[13px] font-semibold text-black underline hover:text-ochre">
              View All Orders →
            </Link>
          </div>
        </div>

        {/* Sidebar: Best Sellers + Low Stock */}
        <div className="space-y-8">
          <div>
            <SectionTitle>Best Selling Products</SectionTitle>
            <AdminCard className="divide-y divide-black/10 !p-0">
              {bestSellingProducts.map((product) => (
                <div key={product.id} className="flex items-center gap-3 p-3.5">
                  <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden border border-ink/20 bg-mist">
                    <Image src={product.images[0]} alt={product.name} fill sizes="44px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-black">{product.name}</p>
                    <p className="font-mono text-[11px] text-black/50">{product.unitsSold} sold</p>
                  </div>
                </div>
              ))}
            </AdminCard>
          </div>

          <div>
            <SectionTitle>Low Stock Alerts</SectionTitle>
            {lowStockProducts.length === 0 ? (
              <AdminCard>
                <p className="text-[12px] text-black/50">Everything is well stocked.</p>
              </AdminCard>
            ) : (
              <AdminCard className="divide-y divide-black/10 !p-0">
                {lowStockProducts.map((product) => {
                  const totalQty = product.sizes.reduce((sum, s) => sum + (s.quantity || 0), 0);
                  return (
                    <div key={product.id} className="flex items-center justify-between gap-3 p-3.5">
                      <p className="truncate text-[12px] font-bold text-black">{product.name}</p>
                      <span className={`flex-shrink-0 font-mono text-[11px] font-bold ${totalQty === 0 ? 'text-danger' : 'text-ochre'}`}>
                        {totalQty === 0 ? 'Out of stock' : `${totalQty} left`}
                      </span>
                    </div>
                  );
                })}
              </AdminCard>
            )}
            <div className="mt-3 text-right">
              <Link href="/admin/products" className="text-[13px] font-semibold text-black underline hover:text-ochre">
                Manage Inventory →
              </Link>
            </div>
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
