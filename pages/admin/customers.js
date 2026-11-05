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
  AdminLoading
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Eye, X, Mail, MapPin, CheckCircle2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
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
  const [filterType, setFilterType] = useState('all');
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

  const registeredCount = useMemo(() => customers.filter((c) => !c.isGuest).length, [customers]);
  const guestCount = useMemo(() => customers.filter((c) => c.isGuest).length, [customers]);

  const filtered = useMemo(() => {
    return customers
      .filter((c) => {
        const s = (search || '').toLowerCase().trim();
        const matchSearch =
          !s ||
          (c.name && c.name.toLowerCase().includes(s)) ||
          (c.email && c.email.toLowerCase().includes(s)) ||
          (c.phone && c.phone.includes(s));

        const matchType =
          filterType === 'all' ||
          (filterType === 'guest' ? c.isGuest : !c.isGuest);

        const matchVerified =
          filterVerified === 'all' ||
          (c.isGuest ? true : filterVerified === 'verified' ? c.isVerified : !c.isVerified);

        return matchSearch && matchType && matchVerified;
      })
      .sort((a, b) => {
        if (sortBy === 'orders') return (b.totalOrders || 0) - (a.totalOrders || 0);
        if (sortBy === 'spent') return (b.totalSpent || 0) - (a.totalSpent || 0);
        return new Date(b.joined) - new Date(a.joined);
      });
  }, [customers, search, filterType, filterVerified, sortBy]);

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <AdminPageHeader
            title="Customers"
            subtitle={`${customers.length} total customers (${registeredCount} registered, ${guestCount} guest)`}
          />

          {/* Quick Segment Tabs */}
          <div className="flex border border-[#272930]/20 bg-white shadow-[2px_2px_0px_0px_#272930] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition ${
                filterType === 'all' ? 'bg-black text-white' : 'text-black hover:bg-black/5'
              }`}
            >
              All ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('registered')}
              className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition ${
                filterType === 'registered' ? 'bg-black text-white' : 'text-black hover:bg-black/5'
              }`}
            >
              Registered ({registeredCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('guest')}
              className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition ${
                filterType === 'guest' ? 'bg-black text-white' : 'text-black hover:bg-black/5'
              }`}
            >
              Guest ({guestCount})
            </button>
          </div>
        </div>

        <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, or phone…" />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] text-black focus:outline-none sm:w-40 font-medium"
          >
            <option value="all">All Types</option>
            <option value="registered">Registered</option>
            <option value="guest">Guest Customers</option>
          </select>
          {filterType !== 'guest' && (
            <select
              value={filterVerified}
              onChange={(e) => setFilterVerified(e.target.value)}
              className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] text-black focus:outline-none sm:w-36 font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>
          )}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] text-black focus:outline-none sm:w-44 font-medium"
          >
            <option value="newest">Newest First</option>
            <option value="orders">Most Orders</option>
            <option value="spent">Highest Spend</option>
          </select>
        </AdminCard>

        {isLoading ? (
          <AdminLoading />
        ) : filtered.length === 0 ? (
          <EmptyState message="No customers found matching your filters." />
        ) : (
          <AdminTable headers={['Customer', 'Type', 'Phone', 'Joined', 'Orders', 'Total Spent', 'Account', '']}>
            {filtered.map((c) => (
              <tr key={c.id} className="transition hover:bg-black/[0.02]">
                <Td>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center overflow-hidden border border-[#272930]/20 text-[11px] font-bold uppercase ${
                        c.isGuest ? 'bg-purple-900 text-[#FFD400]' : 'bg-black text-white'
                      }`}
                    >
                      {c.image ? (
                        <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                      ) : (
                        c.name?.charAt(0) || 'C'
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-black">{c.name}</p>
                        {c.isGuest && (
                          <span className="border border-purple-500 bg-purple-50 text-purple-800 px-1.5 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider">
                            Guest
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-black/50">{c.email}</p>
                    </div>
                  </div>
                </Td>
                <Td>
                  <span className="font-mono text-xs font-semibold text-black/70">
                    {c.isGuest ? 'Guest' : 'Registered'}
                  </span>
                </Td>
                <Td className="text-black/60 font-mono">{c.phone}</Td>
                <Td className="whitespace-nowrap text-black/60 font-mono">{new Date(c.joined).toLocaleDateString()}</Td>
                <Td className="font-mono font-bold">{c.totalOrders}</Td>
                <Td className="font-mono font-bold">৳{(c.totalSpent || 0).toLocaleString()}</Td>
                <Td>
                  {c.isGuest ? (
                    <StatusBadge status="Guest" />
                  ) : (
                    <StatusBadge status={c.isVerified ? 'Verified' : 'Pending'} />
                  )}
                </Td>
                <Td>
                  <button onClick={() => setViewing(c)} className="text-black/40 hover:text-black" title="View Details">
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
              <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">Customer Profile</h3>
                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="font-bold text-black">{viewing.name}</p>
                    {viewing.isGuest && (
                      <span className="border border-purple-500 bg-purple-50 text-purple-800 px-1.5 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider">
                        Guest
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={() => setViewing(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
              </div>

              <div className="flex-1 space-y-6 p-6">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border border-[#272930]/20 text-xl font-bold uppercase ${
                      viewing.isGuest ? 'bg-purple-900 text-[#FFD400]' : 'bg-black text-white'
                    }`}
                  >
                    {viewing.image ? (
                      <img src={viewing.image} alt={viewing.name} className="h-full w-full object-cover" />
                    ) : (
                      viewing.name.charAt(0)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-black">{viewing.name}</p>
                    <p className="break-all text-[12px] text-black/60 font-mono">{viewing.email}</p>
                    <p className="text-[12px] text-black/60 font-mono">{viewing.phone}</p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                      {viewing.isGuest ? 'Customer Type' : 'Account Status'}
                    </span>
                    <StatusBadge status={viewing.isGuest ? 'Guest' : viewing.isVerified ? 'Verified' : 'Pending'} />
                  </div>

                  {viewing.isGuest ? (
                    <div className="mt-2 border-2 border-purple-200 bg-purple-50/70 p-3 text-[11px] text-purple-950">
                      <p className="font-bold">Guest Customer</p>
                      <p className="mt-0.5 text-purple-800">
                        This customer placed orders as a guest without creating an account.
                      </p>
                    </div>
                  ) : !viewing.isVerified ? (
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <AdminBtn variant="ghost" onClick={() => handleResendVerification(viewing)} className="flex-1 justify-center !py-2">
                        <Mail size={12} strokeWidth={1.75} /> Resend Email
                      </AdminBtn>
                      <AdminBtn onClick={() => handleMarkVerified(viewing)} className="flex-1 justify-center !py-2">
                        <CheckCircle2 size={12} strokeWidth={1.75} /> Mark Verified
                      </AdminBtn>
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Orders', value: viewing.totalOrders },
                    { label: 'Spent', value: `৳${viewing.totalSpent.toLocaleString()}` },
                    {
                      label: viewing.isGuest ? 'First Order' : 'Member Since',
                      value: new Date(viewing.joined).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                    },
                  ].map((s) => (
                    <div key={s.label} className="border border-[#272930]/20/12 p-3 text-center">
                      <p className="font-bold text-black">{s.value}</p>
                      <p className="text-[9px] uppercase tracking-[0.15em] text-black/50">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Addresses */}
                <div>
                  <p className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                    <MapPin size={12} strokeWidth={1.75} /> {viewing.isGuest ? 'Delivery Addresses' : 'Saved Addresses'}
                  </p>
                  {(!viewing.addresses || viewing.addresses.length === 0) ? (
                    <p className="text-[12px] text-black/40">No addresses on file.</p>
                  ) : (
                    <div className="space-y-2">
                      {viewing.addresses.map((a, i) => (
                        <div key={i} className="border border-[#272930]/20/12 p-3">
                          <div className="mb-1 flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-black">{a.label}</span>
                            {a.isDefault && <span className="border border-black px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-black">Default</span>}
                          </div>
                          <p className="text-[12px] text-black/70">
                            {a.address}{a.city && !a.address.includes(a.city) ? `, ${a.city}` : ''}
                          </p>
                          {a.phone && <p className="text-[11px] text-black/50 font-mono mt-0.5">{a.phone}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Order History */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                      {viewing.isGuest ? 'Guest Orders' : 'Order History'}
                    </p>
                    <span className="text-[10px] font-mono text-black/40">
                      {(viewing.orders || []).length} order{(viewing.orders || []).length === 1 ? '' : 's'}
                    </span>
                  </div>
                  {(!viewing.orders || viewing.orders.length === 0) ? (
                    <p className="text-[12px] text-black/40">No orders yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {viewing.orders.map((o) => (
                        <div key={o.orderId} className="flex items-center justify-between gap-2 border border-[#272930]/20/12 p-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <Link
                                href={`/admin/orders?search=${o.orderId}`}
                                className="truncate font-mono text-[11px] font-bold text-black hover:underline inline-flex items-center gap-1"
                                title="Open in Orders"
                              >
                                {o.orderId}
                                <ExternalLink size={10} className="text-black/50" />
                              </Link>
                            </div>
                            <p className="truncate text-[11px] text-black/60 mt-0.5">{o.product}</p>
                            <p className="text-[10px] text-black/40">{new Date(o.date).toLocaleDateString()}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[12px] font-bold text-black font-mono">৳{(o.amount || 0).toLocaleString()}</p>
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
