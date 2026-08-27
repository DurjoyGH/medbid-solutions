//pages/admin/orders.js

import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminSearch,
  AdminTable, Td, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiEye, FiX } from "react-icons/fi";
import axios from "axios";

const STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled", "Returned"];

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sendingToPathao, setSendingToPathao] = useState(false);

  useEffect(() => {
    axios.get('/api/admin/orders').then((res) => {
      setOrders(res.data);
      setIsLoading(false);
      const hasUnread = res.data.some(o => !o.isRead);
      if (hasUnread) {
        axios.post('/api/admin/orders/mark-read').catch(console.error);
      }
    }).catch(() => setIsLoading(false));
  }, []);

  const handleSendToPathao = async (orderId) => {
    setSendingToPathao(true);
    try {
      const res = await axios.post(`/api/admin/orders/${orderId}/create-parcel`);
      setOrders((prev) => prev.map((o) => o.orderId === orderId ? res.data.order : o));
      setViewing(res.data.order);
    } catch (err) {
      console.error(err.response?.data?.error || 'Failed to create parcel');
    } finally {
      setSendingToPathao(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setOrders((prev) => prev.map((o) => o.orderId === orderId ? { ...o, status: newStatus } : o));
    if (viewing?.orderId === orderId) setViewing((v) => ({ ...v, status: newStatus }));
    try {
      await axios.patch(`/api/admin/orders/${orderId}`, { status: newStatus });
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleToggleRead = async (orderId, currentIsRead) => {
    const newIsRead = !currentIsRead;
    setOrders((prev) => prev.map((o) => o.orderId === orderId ? { ...o, isRead: newIsRead } : o));
    if (viewing?.orderId === orderId) setViewing((v) => ({ ...v, isRead: newIsRead }));
    try {
      await axios.post(`/api/admin/orders/${orderId}/toggle-read`, { isRead: newIsRead });
    } catch (err) {
      console.error("Failed to toggle read status", err);
    }
  };

  const filtered = orders.filter((o) => {
    const s = search.toLowerCase();
    const matchSearch =
      o.orderId.toLowerCase().includes(s) ||
      o.shippingAddress.fullName.toLowerCase().includes(s);
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    return matchSearch && matchStatus;
  }).sort((a, b) => {
    if (!a.isRead && b.isRead) return -1;
    if (!b.isRead && a.isRead) return 1;
    const aDate = new Date(a.createdAt);
    const bDate = new Date(b.createdAt);
    return sortOrder === "newest" ? bDate - aDate : aDate - bDate;
  });

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, sortOrder]);

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedOrders = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-7xl space-y-6">
          <AdminPageHeader
            title="Orders"
            subtitle={`${orders.length} total orders`}
          />

          {/* Status summary pills */}
          <div className="flex flex-wrap gap-2">
            {["all", ...STATUSES].map((s) => {
              const count = s === "all" ? orders.length : orders.filter((o) => o.status === s).length;
              return (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] transition border ${
                    filterStatus === s
                      ? "bg-[#4A1D11] text-[#ECE5DB] border-[#4A1D11]"
                      : "border-[#4A1D11]/20 text-[#4A1D11]/60 hover:border-[#4A1D11]/50 hover:text-[#4A1D11]"
                  }`}
                >
                  {s === "all" ? "All" : s} ({count})
                </button>
              );
            })}
          </div>

          <AdminCard className="py-3 flex items-center justify-between gap-4">
            <div className="flex-1">
              <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID or customer name…" />
            </div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="border border-[#4A1D11]/20 bg-transparent px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#4A1D11] focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="older">Oldest First</option>
            </select>
          </AdminCard>

          <AdminCard className="p-0">
            {paginatedOrders.length === 0 ? (
              <EmptyState message="No orders match your filters." />
            ) : (
              <>
                <AdminTable headers={["Order ID", "Date", "Customer", "Product", "Qty", "Amount", "Status", ""]}>
                  {paginatedOrders.map((o) => (
                    <tr key={o.orderId} className={`transition ${!o.isRead ? 'bg-[#4A1D11]/5 font-semibold' : 'hover:bg-[#4A1D11]/2'}`}>
                      <Td>
                        <div className="flex items-center gap-2">
                          {!o.isRead && <div className="h-2 w-2 shrink-0 rounded-full bg-red-500" title="New/Updated" />}
                          <span className="font-mono text-[11px] font-semibold text-[#4A1D11]">{o.orderId}</span>
                        </div>
                      </Td>
                      <Td><span className="text-[#4A1D11]/60">{new Date(o.createdAt).toLocaleDateString()}</span></Td>
                      <Td>
                        <div>
                          <p className="font-medium text-[#4A1D11]">{o.shippingAddress.fullName}</p>
                          <p className="text-[10px] text-[#4A1D11]/50">{o.shippingAddress.phone}</p>
                        </div>
                      </Td>
                      <Td>
                        <span className="line-clamp-1">
                          {o.items[0]?.name}{o.items.length > 1 ? ` +${o.items.length - 1} more` : ''}
                        </span>
                      </Td>
                      <Td>{o.items.reduce((sum, i) => sum + i.quantity, 0)}</Td>
                      <Td>৳{o.total.toLocaleString()}</Td>
                      <Td>
                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.orderId, e.target.value)}
                          className="border border-[#4A1D11]/20 bg-transparent px-2 py-1 text-[11px] text-[#4A1D11] focus:outline-none"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </Td>
                      <Td>
                        <button onClick={() => setViewing(o)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]">
                          <FiEye size={14} />
                        </button>
                      </Td>
                    </tr>
                  ))}
                </AdminTable>
                
                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-[#4A1D11]/10 px-4 py-3 sm:px-6">
                    <p className="text-[11px] text-[#4A1D11]/60">
                      Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                      <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</span> of{" "}
                      <span className="font-medium">{filtered.length}</span> results
                    </p>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`flex h-6 w-6 items-center justify-center border text-[11px] transition ${
                            currentPage === page
                              ? "border-[#4A1D11] bg-[#4A1D11] text-[#ECE5DB]"
                              : "border-[#4A1D11]/20 text-[#4A1D11]/70 hover:border-[#4A1D11]/50 hover:text-[#4A1D11]"
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </AdminCard>

          {/* Order Detail Drawer */}
          {viewing && (
            <div className="fixed inset-0 z-50 flex justify-end bg-[#4A1D11]/20 backdrop-blur-sm">
              <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <div>
                    <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">Order Details</h3>
                    <p className="font-mono text-sm font-bold text-[#4A1D11]">{viewing.orderId}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => handleToggleRead(viewing.orderId, viewing.isRead !== false)} className="text-[10px] uppercase tracking-wider text-[#4A1D11]/60 hover:text-[#4A1D11] border border-[#4A1D11]/20 px-2 py-1 rounded">
                      {viewing.isRead === false ? "Mark as Read" : "Mark as Unread"}
                    </button>
                    <button onClick={() => setViewing(null)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={20} /></button>
                  </div>
                </div>

                <div className="flex-1 space-y-5 p-6">
                  {/* Status update */}
                  <div>
                    <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/50">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(viewing.orderId, s)}
                          className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] border transition ${
                            viewing.status === s
                              ? "bg-[#4A1D11] text-[#ECE5DB] border-[#4A1D11]"
                              : "border-[#4A1D11]/20 text-[#4A1D11]/60 hover:border-[#4A1D11]"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pathao Delivery */}
                  <div className="border border-[#4A1D11]/12 p-4 space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/50">Pathao Delivery</p>

                    {viewing.pathao?.consignment_id ? (
                      <div className="border border-green-800/20 bg-green-50 p-3 text-[12px] text-green-800">
                        <p>Consignment ID: <strong>{viewing.pathao.consignment_id}</strong></p>
                        <p className="mt-1">Status: {viewing.pathao.order_status}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleSendToPathao(viewing.orderId)}
                        disabled={sendingToPathao}
                        className="w-full bg-[#4A1D11] py-2.5 text-[11px] uppercase tracking-[0.15em] text-[#ECE5DB] transition hover:bg-[#3a160d] disabled:opacity-60"
                      >
                        {sendingToPathao ? 'Sending...' : 'Send to Pathao'}
                      </button>
                    )}
                  </div>

                  {/* Customer info */}
                  <div className="border border-[#4A1D11]/12 p-4 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/50 mb-2">Customer</p>
                    <p className="font-medium text-[#4A1D11]">{viewing.shippingAddress.fullName}</p>
                    <p className="text-[12px] text-[#4A1D11]/60">{viewing.shippingAddress.phone}</p>
                    <div className="mt-3 text-[12px] text-[#4A1D11]/60 space-y-1">
                      <p><span className="font-medium text-[#4A1D11]/80">Detailed Address:</span> {viewing.shippingAddress.address}</p>
                      <p><span className="font-medium text-[#4A1D11]/80">City:</span> {viewing.shippingAddress.city}</p>
                      {viewing.shippingAddress.zone && <p><span className="font-medium text-[#4A1D11]/80">Zone:</span> {viewing.shippingAddress.zone}</p>}
                      {viewing.shippingAddress.area && <p><span className="font-medium text-[#4A1D11]/80">Area:</span> {viewing.shippingAddress.area}</p>}
                    </div>
                  </div>

                  {/* Product info */}
                  <div className="border border-[#4A1D11]/12 p-4 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/50 mb-2">Order Items</p>
                    <div className="space-y-3">
                      {viewing.items.map((item) => (
                        <div key={item._id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-[#4A1D11]">{item.name}</p>
                            <p className="text-[11px] text-[#4A1D11]/60">
                              Size: {item.size} {item.color ? `— Color: ${item.color}` : ''} — Qty: {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold text-[#4A1D11]">
                            ৳{((item.salePrice ?? item.price) * item.quantity).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="space-y-2 border-t border-[#4A1D11]/12 pt-4">
                    <div className="flex justify-between text-[12px] text-[#4A1D11]/60">
                      <span>Subtotal</span><span>৳{viewing.subtotal.toLocaleString()}</span>
                    </div>
                    {viewing.discountAmount > 0 && (
                      <div className="flex justify-between text-[12px] text-[#4A1D11]/60">
                        <span>Discount</span><span>−৳{viewing.discountAmount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[12px] text-[#4A1D11]/60">
                      <span>Shipping</span><span>৳{viewing.shippingFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-[#4A1D11]">
                      <span>Total</span><span>৳{viewing.total.toLocaleString()}</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-[#4A1D11]/40">
                    Order placed: {new Date(viewing.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      
  );
}

import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

OrdersPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
