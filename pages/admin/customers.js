// pages/admin/customers.js
import { useState, useMemo, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  EmptyState,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Eye, X, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

// NOTE (MVP Step 1 — Frontend): Customer list is mock data, cross-referenced
// with the mock Orders dataset (#8) so order history/totals here are
// consistent with what's shown on the Orders page. "Resend Verification
// Email" and "Mark as Verified" are simulated — a real admin-triggered
// resend needs a new endpoint (the existing /api/auth/resend-code is
// scoped to the logged-in user's own session, not an admin acting on
// someone else's account). Real persistence is Step 2/3.
export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterVerified, setFilterVerified] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/api/admin/customers');
      setCustomers(res.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Failed to load customers.');
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return customers
      .filter((c) => {
        const s = search.toLowerCase();
        const matchSearch = c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s) || c.phone.includes(s);
        const matchVerified = filterVerified === 'all' || (filterVerified === 'verified' ? c.isVerified : !c.isVerified);
        return matchSearch && matchVerified;
      })
      .sort((a, b) => {
        if (sortBy === 'orders') return b.totalOrders - a.totalOrders;
        if (sortBy === 'spent') return b.totalSpent - a.totalSpent;
        return new Date(b.joined) - new Date(a.joined);
      });
  }, [customers, search, filterVerified, sortBy]);

  const handleResendVerification = async (customer) => {
    try {
      await axios.post(`/api/admin/customers/${customer.id}/resend-verification`);
      toast.success(`Verification email resent to ${customer.email}.`);
    } catch (error) {
      console.error('Error resending email:', error);
      toast.error(error.response?.data?.message || 'Failed to resend verification email.');
    }
  };

  const handleMarkVerified = async (customer) => {
    try {
      await axios.put(`/api/admin/customers/${customer.id}/verify`);
      setCustomers((prev) => prev.map((c) => (c.id === customer.id ? { ...c, isVerified: true } : c)));
      if (viewing?.id === customer.id) setViewing((v) => ({ ...v, isVerified: true }));
      toast.success(`${customer.name} marked as verified.`);
    } catch (error) {
      console.error('Error marking as verified:', error);
      toast.error('Failed to verify customer.');
    }
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-7xl space-y-6">
        <AdminPageHeader title="Customers" subtitle={`${customers.length} registered customers`} />

        <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, or phone…" />
          </div>
          <select
            value={filterVerified}
            onChange={(e) => setFilterVerified(e.target.value)}
            className="w-full border-2 border-black bg-white px-3 py-2.5 text-[12px] text-black focus:outline-none sm:w-40"
          >
            <option value="all">All Accounts</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full border-2 border-black bg-white px-3 py-2.5 text-[12px] text-black focus:outline-none sm:w-44"
          >
            <option value="newest">Newest First</option>
            <option value="orders">Most Orders</option>
            <option value="spent">Highest Spend</option>
          </select>
        </AdminCard>

        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <span className="text-sm text-black/50">Loading customers...</span>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState message="No customers found." />
        ) : (
          <AdminTable headers={['Customer', 'Phone', 'Joined', 'Orders', 'Total Spent', 'Account', '']}>
            {filtered.map((c) => (
              <tr key={c.id} className="transition hover:bg-black/[0.02]">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden border-2 border-black bg-black text-[11px] font-bold uppercase text-white">
                      {c.image ? <img src={c.image} alt={c.name} className="h-full w-full object-cover" /> : c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-black">{c.name}</p>
                      <p className="text-[10px] text-black/50">{c.email}</p>
                    </div>
                  </div>
                </Td>
                <Td className="text-black/60">{c.phone}</Td>
                <Td className="whitespace-nowrap text-black/60">{new Date(c.joined).toLocaleDateString()}</Td>
                <Td>{c.totalOrders}</Td>
                <Td className="font-mono">৳{c.totalSpent.toLocaleString()}</Td>
                <Td><StatusBadge status={c.isVerified ? 'Verified' : 'Pending'} /></Td>
                <Td>
                  <button onClick={() => setViewing(c)} className="text-black/40 hover:text-black">
                    <Eye size={15} strokeWidth={1.75} />
                  </button>
                </Td>
              </tr>
            ))}
          </AdminTable>
        )}

        {/* Detail Drawer */}
        {viewing && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
            <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">Customer Profile</h3>
                  <p className="mt-0.5 font-bold text-black">{viewing.name}</p>
                </div>
                <button onClick={() => setViewing(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
              </div>

              <div className="flex-1 space-y-6 p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 border-black bg-black text-xl font-bold uppercase text-white">
                    {viewing.image ? <img src={viewing.image} alt={viewing.name} className="h-full w-full object-cover" /> : viewing.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-black">{viewing.name}</p>
                    <p className="break-all text-[12px] text-black/60">{viewing.email}</p>
                    <p className="text-[12px] text-black/60">{viewing.phone}</p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Account Status</span>
                    <StatusBadge status={viewing.isVerified ? 'Verified' : 'Pending'} />
                  </div>
                  {!viewing.isVerified && (
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <AdminBtn variant="ghost" onClick={() => handleResendVerification(viewing)} className="flex-1 justify-center !py-2">
                        <Mail size={12} strokeWidth={1.75} /> Resend Email
                      </AdminBtn>
                      <AdminBtn onClick={() => handleMarkVerified(viewing)} className="flex-1 justify-center !py-2">
                        <CheckCircle2 size={12} strokeWidth={1.75} /> Mark Verified
                      </AdminBtn>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Orders', value: viewing.totalOrders },
                    { label: 'Spent', value: `৳${viewing.totalSpent.toLocaleString()}` },
                    { label: 'Member Since', value: new Date(viewing.joined).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) },
                  ].map((s) => (
                    <div key={s.label} className="border-2 border-black/12 p-3 text-center">
                      <p className="font-bold text-black">{s.value}</p>
                      <p className="text-[9px] uppercase tracking-[0.15em] text-black/50">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Addresses — FR-003 */}
                <div>
                  <p className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                    <MapPin size={12} strokeWidth={1.75} /> Saved Addresses
                  </p>
                  {viewing.addresses.length === 0 ? (
                    <p className="text-[12px] text-black/40">No saved addresses.</p>
                  ) : (
                    <div className="space-y-2">
                      {viewing.addresses.map((a, i) => (
                        <div key={i} className="border-2 border-black/12 p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-black">{a.label}</span>
                            {a.isDefault && <span className="border border-black px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-black">Default</span>}
                          </div>
                          <p className="text-[12px] text-black/70">{a.address}, {a.city}</p>
                          <p className="text-[11px] text-black/50">{a.phone}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Order History */}
                <div>
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Order History</p>
                  {viewing.orders.length === 0 ? (
                    <p className="text-[12px] text-black/40">No orders yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {viewing.orders.map((o) => (
                        <div key={o.orderId} className="flex items-center justify-between gap-2 border-2 border-black/12 p-3">
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[11px] font-bold text-black">{o.orderId}</p>
                            <p className="truncate text-[11px] text-black/60">{o.product}</p>
                            <p className="text-[10px] text-black/40">{new Date(o.date).toLocaleDateString()}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[12px] font-bold text-black">৳{o.amount.toLocaleString()}</p>
                            <div className="mt-1"><StatusBadge status={o.status} /></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

CustomersPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
