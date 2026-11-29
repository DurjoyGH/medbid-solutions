// pages/admin/orders.js
import { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  EmptyState,
  AdminBtn,
  AdminLoading,
  AdminSelect,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import Spinner from '@/components/ui/Spinner';
import { Eye, X, AlertCircle, ShieldAlert } from 'lucide-react';
import axios from 'axios';
import {
  ORDER_TRANSITIONS,
  ALL_STATUSES,
  PAYMENT_METHODS,
} from '@/data/admin/ordersData';
import { formatStatus } from '@/utils/format';

const ITEMS_PER_PAGE = 10;

// NOTE (MVP Step 1 — Frontend): Orders are seeded mock data, and all status
// changes / "Send to Pathao" actions operate on local state only — nothing
// persists across a refresh, and "Send to Pathao" here simulates a
// consignment ID rather than calling the real /api/admin/orders/[id]/
// create-parcel endpoint (which needs a real, DB-persisted order to look
// up). Real persistence is Step 2 (Database) / Step 3 (Backend). The
// status-transition state machine and per-order status history ARE real
// logic, not mocked — they enforce FR-020's explicit requirement that
// invalid transitions (e.g. Delivered -> Processing) are always rejected.
export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  // const [sendingToPathao, setSendingToPathao] = useState(false); // Send to Pathao is switched off for now
  const [updating, setUpdating] = useState({}); // orderId -> status being applied
  const [showOverride, setShowOverride] = useState(false);
  const [overrideStatus, setOverrideStatus] = useState('');
  const [overrideNote, setOverrideNote] = useState('');
  const [manualTracking, setManualTracking] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/admin/orders');
      setOrders(res.data);
    } catch (err) {
      toast.error('Failed to load orders.');
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return orders
      .filter((o) => {
        const s = search.toLowerCase();
        const fullName = o.shippingAddressSnapshot?.fullName || o.guestName || '';
        const matchSearch = o.orderId.toLowerCase().includes(s) || fullName.toLowerCase().includes(s);
        const matchStatus = filterStatus === 'all' || o.status === filterStatus;
        const matchPayment = filterPayment === 'all' || o.paymentMethod === filterPayment;
        const orderDate = new Date(o.placedAt || o.createdAt);
        const matchFrom = !dateFrom || orderDate >= new Date(dateFrom);
        const matchTo = !dateTo || orderDate <= new Date(dateTo + 'T23:59:59');
        return matchSearch && matchStatus && matchPayment && matchFrom && matchTo;
      })
      .sort((a, b) => {
        const aDate = new Date(a.placedAt || a.createdAt);
        const bDate = new Date(b.placedAt || b.createdAt);
        return sortOrder === 'newest' ? bDate - aDate : aDate - bDate;
      });
  }, [orders, search, filterStatus, filterPayment, dateFrom, dateTo, sortOrder]);

  useEffect(() => { setCurrentPage(1); }, [search, filterStatus, filterPayment, dateFrom, dateTo, sortOrder]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedOrders = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const applyStatusChange = async (orderId, newStatus, note, isOverride = false) => {
    if (updating[orderId]) return false;
    setUpdating((prev) => ({ ...prev, [orderId]: newStatus }));
    try {
      const res = await axios.patch(`/api/admin/orders/${orderId}/status`, {
        status: newStatus,
        note,
        isOverride
      });
      const updatedOrder = res.data;
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updatedOrder : o)));
      // The drawer may have been closed or switched while we were waiting.
      setViewing((current) => (current?.orderId === orderId ? updatedOrder : current));
      toast.success(`Order moved to ${formatStatus(newStatus)}.${updatedOrder.emailSent ? ' Customer notified by email.' : ' No email sent.'}`);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update order status.');
      return false;
    } finally {
      setUpdating(({ [orderId]: _done, ...rest }) => rest);
    }
  };

  const handleStatusChange = (orderId, currentStatus, newStatus) => {
    const allowed = ORDER_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(newStatus)) {
      toast.error(`Cannot move from "${currentStatus}" to "${newStatus}". Allowed next step${allowed.length !== 1 ? 's' : ''}: ${allowed.join(', ') || 'none — this is a terminal status'}.`);
      return;
    }
    applyStatusChange(orderId, newStatus, `Status changed from ${currentStatus} to ${newStatus}`, false);
  };

  const handleOverrideSubmit = async () => {
    if (!overrideStatus) return toast.error('Select a status to apply.');
    if (!overrideNote.trim()) return toast.error('A reason is required for a manual override.');
    const applied = await applyStatusChange(viewing.orderId, overrideStatus, overrideNote, true);
    if (!applied) return; // keep what was typed so it can be retried
    setShowOverride(false);
    setOverrideStatus('');
    setOverrideNote('');
  };

  const handleConfirmCodPayment = (orderId) => {
    // Ideally this hits a real endpoint as well, keeping it client-side fallback for now if no endpoint
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, paymentStatus: 'Paid' } : o)));
    if (viewing?.orderId === orderId) setViewing((v) => ({ ...v, paymentStatus: 'Paid' }));
    toast.success('Cash on Delivery payment confirmed.');
  };

  const handleToggleRead = async (orderId, currentIsRead) => {
    try {
      const res = await axios.patch(`/api/admin/orders/${orderId}/toggle-read`, { isRead: !currentIsRead });
      const updatedOrder = res.data;
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updatedOrder : o)));
      if (viewing?.orderId === orderId) setViewing(updatedOrder);
      window.dispatchEvent(new Event('adminUnreadCountChanged'));
    } catch (err) {
      toast.error('Failed to mark order.');
    }
  };

  // Send to Pathao is switched off for now. Restore this together with its button below.
  // const handleSendToPathao = async (orderId) => {
  //   setSendingToPathao(true);
  //   try {
  //     const res = await axios.post(`/api/admin/orders/${orderId}/create-parcel`, {
  //       // mock pathao fields for now, should open a modal to enter these usually
  //       store_id: 1, recipient_city: 1, recipient_zone: 1, recipient_area: 1, weight: 1, item_quantity: 1, amount_to_collect: 0
  //     });
  //     const updatedOrder = res.data.order || res.data;
  //     setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updatedOrder : o)));
  //     if (viewing?.orderId === orderId) setViewing(updatedOrder);
  //     toast.success('Sent to Pathao successfully.');
  //   } catch (err) {
  //     toast.error(err.response?.data?.error || 'Failed to send to Pathao.');
  //   } finally {
  //     setSendingToPathao(false);
  //   }
  // };

  const handleAttachManualTracking = (orderId) => {
    // Requires backend implementation
    if (!manualTracking.trim()) return toast.error('Enter a tracking reference first.');
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, trackingReference: manualTracking.trim() } : o)));
    if (viewing?.orderId === orderId) setViewing((v) => ({ ...v, trackingReference: manualTracking.trim() }));
    setManualTracking('');
    toast.success('Tracking reference attached.');
  };

  const clearDateFilters = () => { setDateFrom(''); setDateTo(''); };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-7xl space-y-6">
        <AdminPageHeader title="Orders" subtitle={`${orders.length} total orders`} />

        {/* Status summary pills */}
        <div className="flex flex-wrap gap-2">
          {['all', ...ALL_STATUSES].map((s) => {
            const count = s === 'all' ? orders.length : orders.filter((o) => o.status === s).length;
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`inline-flex h-9 items-center rounded-full border px-3.5 text-[13px] font-semibold capitalize transition-colors ${
 filterStatus === s ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink/70 hover:border-ink hover:text-ink'
 }`}
              >
                {s === 'all' ? 'All' : s.replace(/_/g, ' ')} <span className="tabular ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Filters — FR-020: filterable by status, date, payment method */}
        <AdminCard className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1"><AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID or customer name…" /></div>
          <AdminSelect aria-label="Filter by payment method" value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)} className="lg:w-auto w-full">
            <option value="all">All Payment Methods</option>
            {PAYMENT_METHODS.map((p) => <option key={p} value={p}>{p}</option>)}
          </AdminSelect>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="field h-10 text-[13.5px] sm:w-auto w-full" />
            <span className="hidden text-[11px] text-black/40 sm:inline">to</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="field h-10 text-[13.5px] sm:w-auto w-full" />
            {(dateFrom || dateTo) && (
              <button onClick={clearDateFilters} className="text-[11px] text-black/50 underline hover:text-black">Clear</button>
            )}
          </div>
          <AdminSelect aria-label="Sort orders" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="lg:w-auto w-full">
            <option value="newest">Newest First</option>
            <option value="older">Oldest First</option>
          </AdminSelect>
        </AdminCard>

        {paginatedOrders.length === 0 ? (
          <EmptyState message="No orders match your filters." />
        ) : (
          <div>
            <AdminTable headers={['Order ID', 'Date', 'Customer', 'Product', 'Qty', 'Payment', 'Amount', 'Status', '']}>
              {paginatedOrders.map((o) => {
                const allowed = ORDER_TRANSITIONS[o.status] || [];
                return (
                  <tr key={o.orderId} className={`transition ${!o.isRead ? 'bg-signal/10' : 'hover:bg-black/[0.02]'}`}>
                    <Td>
                      <span className="font-mono text-[11px] font-bold text-black">{o.orderId}</span>
                    </Td>
                    <Td><span className="whitespace-nowrap text-black/60">{new Date(o.placedAt || o.createdAt).toLocaleDateString()}</span></Td>
                    <Td>
                      <p className="font-bold text-black">{o.shippingAddressSnapshot?.fullName || o.guestName}</p>
                      <p className="text-[10px] text-black/50">{o.shippingAddressSnapshot?.phone || o.guestPhone}</p>
                    </Td>
                    <Td><span className="line-clamp-1">{o.items[0]?.name}{o.items.length > 1 ? ` +${o.items.length - 1} more` : ''}</span></Td>
                    <Td>{o.items.reduce((sum, i) => sum + i.quantity, 0)}</Td>
                    <Td>
                      <p className="text-black/70">{o.paymentMethod}</p>
                      <p className={`text-[10px] font-bold ${o.paymentStatus === 'Paid' ? 'text-success' : o.paymentStatus === 'Refunded' ? 'text-[#6B46C1]' : o.paymentStatus === 'Failed' ? 'text-danger' : 'text-ochre'}`}>
                        {o.paymentStatus}
                      </p>
                    </Td>
                    <Td>৳{(o.total || o.grandTotal || 0).toLocaleString()}</Td>
                    <Td>
                      {updating[o.orderId] ? (
                        <span role="status" className="flex h-9 items-center gap-2 whitespace-nowrap text-[13px] font-semibold text-ink/70">
                          <Spinner size={15} /> Updating…
                        </span>
                      ) : (
                      <AdminSelect
                        aria-label="Change order status"
                        value=""
                        onChange={(e) => e.target.value && handleStatusChange(o.orderId, o.status, e.target.value)}
                        className="!h-9"
                      >
                        <option value="" disabled>{o.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                        {allowed.length === 0 ? (
                          <option disabled>No further transitions</option>
                        ) : (
                          allowed.map((s) => <option key={s} value={s}>Move to {s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)
                        )}
                      </AdminSelect>
                      )}
                    </Td>
                    <Td>
                      <button onClick={() => setViewing(o)} className="text-black/40 transition hover:text-black">
                        <Eye size={15} strokeWidth={1.75} />
                      </button>
                    </Td>
                  </tr>
                );
              })}
            </AdminTable>

            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-ink/10 bg-white px-4 py-3">
                <p className="text-[11px] text-black/60">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`flex h-7 w-7 items-center justify-center border-2 text-[11px] transition ${
                        currentPage === page ? 'border-black bg-black text-white' : 'border-black/20 text-black/70 hover:border-ink'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Order Detail Drawer */}
        {viewing && (() => {
          const allowed = ORDER_TRANSITIONS[viewing.status] || [];
          return (
            <div data-lenis-prevent="true" className="fixed inset-0 z-50 overscroll-contain flex justify-end bg-ink/55">
              <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-pop overscroll-contain">
                <div className="flex items-center justify-between border-b border-ink/20 px-6 py-4">
                  <div>
                    <h3 className="text-[13px] font-semibold text-black">Order Details</h3>
                    <p className="font-mono text-sm font-bold text-black">{viewing.orderId}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleToggleRead(viewing.orderId, viewing.isRead)} className="border border-ink/20 px-2 py-1 text-xs font-semibold text-black hover:bg-ink hover:text-white">
                      {!viewing.isRead ? 'Mark Read' : 'Mark Unread'}
                    </button>
                    <button onClick={() => setViewing(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
                  </div>
                </div>

                <div className="flex-1 space-y-5 p-6">
                  {/* Status update — FR-020: only valid next states are offered */}
                  <div>
                    <p className="mb-2 text-xs font-semibold text-black/50">Current Status</p>
                    <StatusBadge status={viewing.status} />
                    {updating[viewing.orderId] && (
                      <p role="status" className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-ink/70">
                        <Spinner size={15} /> Updating to {formatStatus(updating[viewing.orderId])}…
                      </p>
                    )}

                    <p className="mb-2 mt-4 text-xs font-semibold text-black/50">
                      {allowed.length === 0 ? 'No further transitions (terminal status)' : 'Move To'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {allowed.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(viewing.orderId, viewing.status, s)}
                          disabled={Boolean(updating[viewing.orderId])}
                          className="inline-flex items-center gap-1.5 border border-ink/20 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-ink hover:text-white disabled:cursor-wait disabled:opacity-50"
                        >
                          {updating[viewing.orderId] === s && <Spinner size={12} />}
                          {s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setShowOverride((v) => !v)}
                      className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-black/40 hover:text-danger"
                    >
                      <ShieldAlert size={12} strokeWidth={1.75} /> Manual Override
                    </button>

                    {showOverride && (
                      <div className="mt-2 space-y-2 border-2 border-dashed border-danger/40 bg-danger/5 p-3">
                        <p className="flex items-start gap-1.5 text-[10px] text-danger">
                          <AlertCircle size={12} strokeWidth={1.75} className="mt-0.5 flex-shrink-0" />
                          Bypasses the normal flow. A reason is required and is recorded in this order's status history.
                        </p>
                        <AdminSelect aria-label="Override status" value={overrideStatus} onChange={(e) => setOverrideStatus(e.target.value)} className="!h-9 w-full">
                          <option value="">Select status…</option>
                          {ALL_STATUSES.filter((s) => s !== viewing.status).map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
                        </AdminSelect>
                        <input
                          value={overrideNote}
                          onChange={(e) => setOverrideNote(e.target.value)}
                          placeholder="Reason for override (required)"
                          className="field !h-9 text-[13.5px] w-full"
                        />
                        <AdminBtn variant="danger" onClick={handleOverrideSubmit} disabled={Boolean(updating[viewing.orderId])} className="w-full justify-center !py-2">
                          {updating[viewing.orderId] ? <><Spinner size={14} /> Applying…</> : 'Apply Override'}
                        </AdminBtn>
                      </div>
                    )}
                  </div>

                  {/* Payment */}
                  <div className="border border-ink/12 p-4 space-y-2">
                    <p className="mb-1 text-xs font-semibold text-black/50">Payment</p>
                    <p className="text-[13px] text-black">{viewing.paymentMethod}</p>
                    <p className={`text-[12px] font-bold ${viewing.paymentStatus === 'Paid' ? 'text-success' : viewing.paymentStatus === 'Refunded' ? 'text-[#6B46C1]' : viewing.paymentStatus === 'Failed' ? 'text-danger' : 'text-ochre'}`}>
                      {viewing.paymentStatus}
                    </p>
                    {viewing.paymentMethod === 'Cash on Delivery' && viewing.paymentStatus === 'Due on Delivery' && (
                      <AdminBtn onClick={() => handleConfirmCodPayment(viewing.orderId)} className="mt-2 w-full justify-center">
                        Confirm COD Payment Received
                      </AdminBtn>
                    )}
                  </div>

                  {/* Delivery */}
                  <div className="border border-ink/12 p-4 space-y-3">
                    <p className="text-xs font-semibold text-black/50">Delivery</p>

                    {viewing.pathao?.consignment_id ? (
                      <div className="border-2 border-success/30 bg-success/5 p-3 text-[12px] text-success">
                        <p>Pathao Consignment: <strong>{viewing.pathao.consignment_id}</strong></p>
                        <p className="mt-1">Status: {viewing.pathao.order_status}</p>
                      </div>
                    ) : viewing.trackingReference ? (
                      <div className="border border-ink/15 bg-black/[0.02] p-3 text-[12px] text-black">
                        Manual tracking reference: <strong className="font-mono">{viewing.trackingReference}</strong>
                      </div>
                    ) : (
                      <>
                        {/* Send to Pathao is switched off for now.
                        <AdminBtn onClick={() => handleSendToPathao(viewing.orderId)} disabled={sendingToPathao} className="w-full justify-center">
                          {sendingToPathao ? 'Sending…' : 'Send to Pathao'}
                        </AdminBtn>
                        */}
                        <div className="flex gap-2">
                          <input
                            value={manualTracking}
                            onChange={(e) => setManualTracking(e.target.value)}
                            placeholder="Enter tracking reference"
                            className="field !h-9 text-[13.5px] flex-1"
                          />
                          <AdminBtn variant="ghost" onClick={() => handleAttachManualTracking(viewing.orderId)} className="!px-3">Attach</AdminBtn>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Customer */}
                  {(() => {
                    const shipping = viewing.shippingAddressSnapshot || {};
                    const customerName = (shipping.fullName || viewing.guestName || viewing.user?.name || '').trim();
                    const phone = (shipping.phone || viewing.guestPhone || '').trim();
                    const altPhone = (viewing.customerAltPhone || viewing.altPhone || shipping.altPhone || '').trim();
                    const whatsapp = (viewing.customerWhatsapp || viewing.whatsapp || viewing.guestWhatsapp || shipping.whatsapp || '').trim();
                    const email = (viewing.customerEmail || viewing.guestEmail || shipping.email || viewing.user?.email || '').trim();
                    const address = (shipping.address || '').trim();
                    const city = (shipping.city || '').trim();
                    const zone = (shipping.zone || '').trim();
                    const area = (shipping.area || '').trim();
                    const note = (viewing.note || viewing.customerNote || shipping.note || '').trim();

                    const billing = viewing.billingAddressSnapshot || {};
                    const billingName = (billing.fullName || '').trim();
                    const billingPhone = (billing.phone || '').trim();
                    const billingAddress = (billing.address || '').trim();
                    const billingCity = (billing.city || '').trim();
                    const billingZone = (billing.zone || '').trim();
                    const billingArea = (billing.area || '').trim();
                    const hasBilling = Boolean(billingName || billingPhone || billingAddress || billingCity);

                    return (
                      <div className="border border-ink/12 p-4 space-y-2">
                        <p className="mb-1 text-xs font-semibold text-black/50">Customer</p>

                        {customerName && <p className="font-bold text-black">{customerName}</p>}

                        <div className="space-y-1 text-[12px] text-black/70">
                          {phone && (
                            <p><span className="text-black/50 font-medium">Phone:</span> <span className="font-mono text-black">{phone}</span></p>
                          )}
                          {altPhone && (
                            <p><span className="text-black/50 font-medium">Alt. Phone:</span> <span className="font-mono text-black">{altPhone}</span></p>
                          )}
                          {whatsapp && (
                            <p><span className="text-black/50 font-medium">WhatsApp:</span> <span className="font-mono text-black">{whatsapp}</span></p>
                          )}
                          {email && (
                            <p><span className="text-black/50 font-medium">Email:</span> <span className="text-black">{email}</span></p>
                          )}
                        </div>

                        {(address || city || zone || area) && (
                          <div className="mt-2.5 border-t border-black/10 pt-2 space-y-1 text-[12px] text-black/70">
                            <p className="text-xs font-semibold text-black/50">Shipping Address</p>
                            {address && <p><span className="text-black/50 font-medium">Address:</span> {address}</p>}
                            {city && <p><span className="text-black/50 font-medium">City:</span> {city}</p>}
                            {zone && <p><span className="text-black/50 font-medium">Zone:</span> {zone}</p>}
                            {area && <p><span className="text-black/50 font-medium">Area / Union:</span> {area}</p>}
                          </div>
                        )}

                        {hasBilling && (
                          <div className="mt-2.5 border-t border-black/10 pt-2 space-y-1 text-[12px] text-black/70">
                            <p className="text-xs font-semibold text-black/50">Billing Address</p>
                            {billingName && <p className="font-medium text-black">{billingName}</p>}
                            {billingPhone && <p><span className="text-black/50 font-medium">Phone:</span> <span className="font-mono text-black">{billingPhone}</span></p>}
                            {billingAddress && <p><span className="text-black/50 font-medium">Address:</span> {billingAddress}</p>}
                            {billingCity && <p><span className="text-black/50 font-medium">City:</span> {billingCity}</p>}
                            {billingZone && <p><span className="text-black/50 font-medium">Zone:</span> {billingZone}</p>}
                            {billingArea && <p><span className="text-black/50 font-medium">Area / Union:</span> {billingArea}</p>}
                          </div>
                        )}

                        {note && (
                          <div className="mt-2.5 rounded border border-black/15 bg-black/[0.02] p-2.5 text-[12px]">
                            <p className="text-xs font-semibold text-black/50">Note for Delivery</p>
                            <p className="mt-1 text-black/80 italic whitespace-pre-wrap">{note}</p>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Items */}
                  <div className="border border-ink/12 p-4 space-y-3">
                    <p className="text-xs font-semibold text-black/50">Order Items</p>
                    {viewing.items.map((item) => {
                      const sizeVal = item.sizeLabel || item.size;
                      const hasSize = Boolean(sizeVal && sizeVal !== 'No Size' && sizeVal.trim() !== '');
                      const colorVal = item.colorLabel || item.color;
                      const hasColor = Boolean(colorVal && colorVal.trim() !== '');

                      return (
                        <div key={item._id} className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-black">{item.name}</p>
                            <p className="text-[11px] text-black/60">
                              {hasSize && <span>Size: {sizeVal} </span>}
                              {hasColor && <span>{hasSize ? '— ' : ''}Color: {colorVal} </span>}
                              <span>{(hasSize || hasColor) ? '— ' : ''}Qty: {item.quantity}</span>
                            </p>
                          </div>
                          <p className="font-bold text-black">৳{((item.salePrice ?? item.price) * item.quantity).toLocaleString()}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary */}
                  <div className="space-y-2 border-t border-ink/12 pt-4">
                    <div className="flex justify-between text-[12px] text-black/60"><span>Subtotal</span><span>৳{(viewing.subtotal || viewing.total || 0).toLocaleString()}</span></div>
                    {viewing.discountTotal > 0 && <div className="flex justify-between text-[12px] text-black/60"><span>Discount {viewing.couponCode && `(${viewing.couponCode})`}</span><span>−৳{viewing.discountTotal.toLocaleString()}</span></div>}
                    <div className="flex justify-between text-[12px] text-black/60"><span>Shipping</span><span>৳{(viewing.shippingCost || 0).toLocaleString()}</span></div>
                    <div className="flex justify-between border-t border-ink/20 pt-2 font-bold text-black"><span>Total</span><span>৳{(viewing.total || viewing.grandTotal || 0).toLocaleString()}</span></div>
                  </div>

                  {/* Status history — FR-020 acceptance criterion: attributed + visible */}
                  <div>
                    <p className="mb-2 text-xs font-semibold text-black/50">Status History</p>
                    <div className="space-y-2 border-l border-ink/20 pl-4">
                      {viewing.statusHistory.map((h, i) => (
                        <div key={i} className="relative">
                          <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-ink" />
                          <p className="text-[12px] font-bold text-black">
                            {h.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} {h.isOverride && <span className="ml-1 text-xs font-semibold text-danger">Override</span>}
                          </p>
                          <p className="text-[11px] text-black/50">{h.note} — {h.changedBy}</p>
                          <p className="text-[10px] text-black/35">{new Date(h.at || h.changedAt).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </>
  );
}

OrdersPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
