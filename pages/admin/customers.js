import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch,
  AdminTable, Td, StatusBadge, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiEye, FiX } from "react-icons/fi";



const statusColor = {
  Processing: "text-violet-600 bg-violet-50",
  Shipped:    "text-blue-600 bg-blue-50",
  Delivered:  "text-emerald-600 bg-emerald-50",
  Pending:    "text-amber-600 bg-amber-50",
  Cancelled:  "text-red-600 bg-red-50",
};

export default function CustomersPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    fetch("/api/admin/customers").then((r) => r.json()).then((data) => { setCustomers(data); setIsLoading(false); });
  }, []);

  const filtered = customers.filter((c) => {
    const s = search.toLowerCase();
    return c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s);
  });

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-7xl space-y-6">
          <AdminPageHeader
            title="Customers"
            subtitle={`${customers.length} registered customers`}
          />

          <AdminCard className="py-3">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" />
          </AdminCard>

          <AdminCard className="p-0">
            {filtered.length === 0 ? (
              <EmptyState message="No customers found." />
            ) : (
              <AdminTable headers={["Customer", "Phone", "Joined", "Orders", "Total Spent", "Status", ""]}>
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#4A1D11]/2">
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A1D11] text-[11px] uppercase text-[#ECE5DB] overflow-hidden">
                          {c.image ? (
                            <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                          ) : (
                            c.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-[#4A1D11]">{c.name}</p>
                          <p className="text-[10px] text-[#4A1D11]/50">{c.email}</p>
                        </div>
                      </div>
                    </Td>
                    <Td><span className="text-[#4A1D11]/60">{c.phone}</span></Td>
                    <Td><span className="text-[#4A1D11]/60">{c.joined}</span></Td>
                    <Td>{c.totalOrders}</Td>
                    <Td>৳{c.totalSpent.toLocaleString()}</Td>
                    <Td><StatusBadge status={c.status} /></Td>
                    <Td>
                      <button onClick={() => setViewing(c)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]">
                        <FiEye size={14} />
                      </button>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </AdminCard>

          {/* Customer Detail Drawer */}
          {viewing && (
            <div className="fixed inset-0 z-50 flex justify-end bg-[#4A1D11]/20 backdrop-blur-sm">
              <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <div>
                    <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">Customer Profile</h3>
                    <p className="mt-0.5 font-medium text-[#4A1D11]">{viewing.name}</p>
                  </div>
                  <button onClick={() => setViewing(null)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={20} /></button>
                </div>

                <div className="flex-1 space-y-5 p-6">
                  {/* Avatar + info */}
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#4A1D11] text-xl uppercase text-[#ECE5DB] overflow-hidden">
                      {viewing.image ? (
                        <img src={viewing.image} alt={viewing.name} className="h-full w-full object-cover" />
                      ) : (
                        viewing.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-[#4A1D11]">{viewing.name}</p>
                      <p className="text-[12px] text-[#4A1D11]/60">{viewing.email}</p>
                      <p className="text-[12px] text-[#4A1D11]/60">{viewing.phone}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Orders",     value: viewing.totalOrders },
                      { label: "Spent",      value: `৳${viewing.totalSpent.toLocaleString()}` },
                      { label: "Member Since", value: viewing.joined },
                    ].map((s) => (
                      <div key={s.label} className="border border-[#4A1D11]/12 p-3 text-center">
                        <p className="font-semibold text-[#4A1D11]">{s.value}</p>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-[#4A1D11]/50">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Order History */}
                  <div>
                    <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/50">Order History</p>
                    <div className="space-y-3">
                      {viewing.orders.map((o) => (
                        <div key={o.id} className="flex items-center justify-between border border-[#4A1D11]/12 p-3">
                          <div>
                            <p className="font-mono text-[11px] font-semibold text-[#4A1D11]">{o.id}</p>
                            <p className="text-[11px] text-[#4A1D11]/60">{o.product}</p>
                            <p className="text-[10px] text-[#4A1D11]/40">{o.date}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[12px] font-semibold text-[#4A1D11]">৳{o.amount.toLocaleString()}</p>
                            <span className={`mt-1 inline-block px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] ${statusColor[o.status]}`}>
                              {o.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      
  );
}


import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

CustomersPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
