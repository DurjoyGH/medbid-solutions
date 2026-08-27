import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, StatCard, AdminLoading } from "@/components/admin/AdminShared";
import { FiShoppingCart, FiUsers, FiPackage, FiTrendingUp, FiAlertCircle, FiClock } from "react-icons/fi";
import Link from "next/link";

const statusColor = {
  Processing: "text-violet-600 bg-violet-50",
  Shipped:    "text-blue-600 bg-blue-50",
  Delivered:  "text-emerald-600 bg-emerald-50",
  Pending:    "text-amber-600 bg-amber-50",
  Cancelled:  "text-red-600 bg-red-50",
};

const quickLinks = [
  { label: "Add Product",      href: "/admin/products?action=new" },
  { label: "View Orders",      href: "/admin/orders" },
  { label: "Create Discount",  href: "/admin/discounts?action=new" },
  { label: "Edit Homepage",    href: "/admin/homepage" },
  { label: "Manage Accounts",  href: "/admin/accounts" },
  { label: "Size Guides",      href: "/admin/size-guides" },
];

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(res => res.json())
      .then(d => {
        setData(d);
        setIsLoading(false);
      })
      .catch(e => {
        console.error(e);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) return <AdminLoading />;

  const stats = [
    { label: "Total Revenue",  value: data?.stats?.totalRevenue || "৳0", delta: data?.stats?.revenueDelta || "", icon: FiTrendingUp },
    { label: "Total Orders",   value: data?.stats?.totalOrders || "0",        delta: data?.stats?.ordersDelta || "",  icon: FiShoppingCart },
    { label: "Products",       value: data?.stats?.totalProducts || "0",         delta: data?.stats?.productsDelta || "",     icon: FiPackage },
    { label: "Customers",      value: data?.stats?.totalCustomers || "0",      delta: data?.stats?.customersDelta || "",  icon: FiUsers },
  ];

  const recentOrders = data?.recentOrders || [];
  const lowStock = data?.lowStock || [];

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <AdminPageHeader
        title="Dashboard"
        subtitle="64/4 Ateliers — admin overview"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} delta={s.delta} icon={s.icon} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="lg:col-span-2">
          <AdminCard className="h-full">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Recent Orders</h3>
              <Link href="/admin/orders" className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11] underline hover:text-[#4A1D11]/70">
                View All
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="py-10 text-center text-[11px] uppercase tracking-[0.1em] text-[#4A1D11]/40">No orders yet</div>
            ) : (
              <div className="space-y-1">
                {recentOrders.map((o, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-[#4A1D11]/8 py-2.5 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-[#4A1D11]/40">{o.id}</span>
                      <div>
                        <p className="text-[12px] font-medium text-[#4A1D11]">{o.customer}</p>
                        <p className="text-[10px] text-[#4A1D11]/50">{o.product}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[12px] font-medium text-[#4A1D11]">{o.amount}</span>
                      <span className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] ${statusColor[o.status] || "text-gray-600 bg-gray-50"}`}>
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Low stock alert */}
          <AdminCard>
            <div className="mb-3 flex items-center gap-2">
              <FiAlertCircle size={13} className="text-red-500" />
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Low Stock Alert</h3>
            </div>
            
            {lowStock.length === 0 ? (
              <div className="py-4 text-center">
                 <p className="text-[11px] uppercase tracking-[0.1em] text-[#4A1D11]/40">No Low Stock Items</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {lowStock.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between">
                    <div>
                      <p className="text-[12px] text-[#4A1D11]">{item.name}</p>
                      <p className="text-[10px] font-mono text-[#4A1D11]/40">{item.sku}</p>
                    </div>
                    <span className={`text-[11px] font-semibold ${item.stock === 0 ? 'text-red-600' : 'text-amber-600'}`}>
                      {item.stock} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          {/* Quick Links */}
          <AdminCard>
            <h3 className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              {quickLinks.map((ql) => (
                <Link
                  key={ql.label}
                  href={ql.href}
                  className="flex items-center justify-center border border-[#4A1D11]/15 px-2 py-2.5 text-center text-[10px] uppercase tracking-[0.12em] text-[#4A1D11]/70 transition hover:border-[#4A1D11]/40 hover:text-[#4A1D11]"
                >
                  {ql.label}
                </Link>
              ))}
            </div>
          </AdminCard>

          {/* Scheduled launches */}
          <AdminCard>
            <div className="mb-3 flex items-center gap-2">
              <FiClock size={13} className="text-violet-500" />
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Upcoming Launches</h3>
            </div>
            {!data?.upcomingLaunches || data.upcomingLaunches.length === 0 ? (
              <div className="py-4 text-center">
                 <p className="text-[11px] uppercase tracking-[0.1em] text-[#4A1D11]/40">No Upcoming Launches</p>
              </div>
            ) : (
              <div className="space-y-2">
                {data.upcomingLaunches.map((l, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-[#4A1D11]/8 py-2 last:border-0">
                    <p className="text-[11px] text-[#4A1D11]">{l.name}</p>
                    <p className="text-[10px] text-violet-600">{l.date}</p>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
}

import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

AdminDashboard.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
