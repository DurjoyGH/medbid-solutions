import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, StatCard } from "@/components/admin/AdminShared";
import { FiTrendingUp, FiShoppingCart, FiUsers, FiEye, FiLoader } from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(e => {
        setError("Failed to load analytics");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      
          <div className="flex h-[60vh] items-center justify-center">
            <FiLoader className="animate-spin text-[#4A1D11] text-3xl" />
          </div>
        
    );
  }

  if (error || !data) {
    return (
      
          <div className="p-8 text-center text-red-600">{error}</div>
        
    );
  }

  const {
    topClicked,
    totalRevenue,
    revenueDelta,
    ordersThisMonth,
    ordersDelta,
    usersThisMonth,
    usersDelta,
    monthlyRevenue,
    topProducts,
    recentActivity
  } = data;

  const stats = [
    { label: "Total Revenue",      value: `৳${totalRevenue.toLocaleString()}`, delta: "", icon: FiTrendingUp },
    { label: "Orders (MTD)",       value: ordersThisMonth.toString(),         delta: Number(ordersDelta) >= 0 ? `+${ordersDelta}%` : `${ordersDelta}%`, icon: FiShoppingCart },
    { label: "Visitors (MTD)",     value: "Coming Soon",                      delta: "via Google Analytics", icon: FiEye },
    { label: "New Customers (MTD)",value: usersThisMonth.toString(),          delta: Number(usersDelta) >= 0 ? `+${usersDelta}%` : `${usersDelta}%`, icon: FiUsers },
  ];

  return (
    
        <div className="mx-auto max-w-7xl space-y-7">
          <AdminPageHeader title="Analytics" subtitle="Sales, traffic, and performance overview" />

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => <StatCard key={s.label} {...s} />)}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Revenue chart (bar) */}
            <div className="lg:col-span-2">
              <AdminCard className="h-full">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Monthly Revenue (Last 6 Months)</h3>
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyRevenue}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#4A1D11" strokeOpacity={0.1} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#4A1D11", opacity: 0.6 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#4A1D11", opacity: 0.6 }} tickFormatter={(val) => `৳${(val/1000).toFixed(0)}k`} />
                      <Tooltip 
                        cursor={{ fill: "#4A1D11", opacity: 0.05 }}
                        contentStyle={{ backgroundColor: "#ECE5DB", border: "1px solid rgba(74,29,17,0.2)", borderRadius: "4px", fontSize: "12px", color: "#4A1D11" }}
                        formatter={(value) => [`৳${value.toLocaleString()}`, "Revenue"]}
                      />
                      <Bar dataKey="revenue" fill="#4A1D11" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </AdminCard>
            </div>

            {/* Top Clicked Products */}
            <div>
              <AdminCard className="h-full">
                <h3 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Top 5 Clicked Products</h3>
                <div className="space-y-4">
                  {topClicked.length > 0 ? topClicked.map((t) => (
                    <div key={t.name}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <p className="text-[12px] text-[#4A1D11] truncate max-w-[150px]" title={t.name}>{t.name}</p>
                        <p className="text-[11px] text-[#4A1D11]/60">{t.clicks.toLocaleString()} clicks ({t.percent}%)</p>
                      </div>
                      <div className="h-1.5 w-full bg-[#4A1D11]/8">
                        <div
                          className="h-full bg-[#4A1D11]"
                          style={{ width: `${t.percent}%` }}
                        />
                      </div>
                    </div>
                  )) : (
                     <p className="text-[11px] text-[#4A1D11]/60">No click data available yet.</p>
                  )}
                </div>
              </AdminCard>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Top Products */}
            <AdminCard>
              <h3 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Top Products by Revenue</h3>
              <div className="space-y-4">
                {topProducts.length > 0 ? topProducts.map((p, i) => (
                  <div key={p.name}>
                    <div className="mb-1 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-['PP_New_Editorial'] text-base text-[#4A1D11]/30">0{i + 1}</span>
                        <div>
                          <p className="text-[12px] font-medium text-[#4A1D11] truncate max-w-[180px]" title={p.name}>{p.name}</p>
                          <p className="text-[10px] text-[#4A1D11]/50">{p.units} units sold</p>
                        </div>
                      </div>
                      <p className="text-[12px] font-semibold text-[#4A1D11]">৳{p.revenue.toLocaleString()}</p>
                    </div>
                    <div className="h-1 w-full bg-[#4A1D11]/8">
                      <div className="h-full bg-[#4A1D11]/50" style={{ width: `${p.percent}%` }} />
                    </div>
                  </div>
                )) : (
                  <p className="text-[11px] text-[#4A1D11]/60">No revenue data available.</p>
                )}
              </div>
            </AdminCard>

            {/* Activity feed */}
            <AdminCard>
              <h3 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Recent Activity</h3>
              <div className="space-y-1">
                {recentActivity.length > 0 ? recentActivity.map((a, i) => (
                  <div key={i} className="flex items-start justify-between border-b border-[#4A1D11]/8 py-3 last:border-0">
                    <div>
                      <p className="text-[12px] font-medium text-[#4A1D11]">{a.event}</p>
                      <p className="text-[10px] text-[#4A1D11]/55">{a.detail}</p>
                    </div>
                    <p className="ml-4 shrink-0 text-[10px] text-[#4A1D11]/40">{a.time}</p>
                  </div>
                )) : (
                  <p className="text-[11px] text-[#4A1D11]/60 py-2">No recent activity.</p>
                )}
              </div>
            </AdminCard>
          </div>

          {/* Orders by month */}
          <AdminCard>
            <h3 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Orders Summary (Last 6 Months)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#4A1D11]/12">
                    {["Month", "Orders", "Revenue", "Avg. Order Value", "Growth"].map((h) => (
                      <th key={h} className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4A1D11]/50">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4A1D11]/8">
                  {monthlyRevenue.slice().reverse().map((m, i, arr) => {
                    const aov = m.orders > 0 ? Math.round(m.revenue / m.orders) : 0;
                    const prev = arr[i + 1];
                    let growth = "—";
                    if (prev && prev.revenue > 0) {
                      growth = (((m.revenue - prev.revenue) / prev.revenue) * 100).toFixed(1);
                    } else if (prev && prev.revenue === 0 && m.revenue > 0) {
                       growth = "100.0";
                    }
                    return (
                      <tr key={m.month} className="hover:bg-[#4A1D11]/2">
                        <td className="px-4 py-3 font-medium text-[#4A1D11]">{m.month}</td>
                        <td className="px-4 py-3 text-[#4A1D11]/80">{m.orders}</td>
                        <td className="px-4 py-3 text-[#4A1D11]/80">৳{m.revenue.toLocaleString()}</td>
                        <td className="px-4 py-3 text-[#4A1D11]/80">৳{aov.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          {growth !== "—" ? (
                            <span className={Number(growth) >= 0 ? "text-emerald-600" : "text-red-500"}>
                              {Number(growth) >= 0 ? "+" : ""}{growth}%
                            </span>
                          ) : (
                            <span className="text-[#4A1D11]/40">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      
  );
}


import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

AnalyticsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
