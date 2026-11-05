import Head from 'next/head';
import { useState, useEffect } from 'react';
import { Search, Copy, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import AccountLayout from '@/components/account/AccountLayout';
import OrderTrackingTimeline from '@/components/account/OrderTrackingTimeline';
import { STATUS_STYLES } from '@/data/account/accountData';
import { toast } from 'sonner';
import LoadingState from '@/components/ui/LoadingState';

export default function TrackOrderPage() {
  const { data: session, status } = useSession();
  const [orderId, setOrderId] = useState('');
  const [tracked, setTracked] = useState(null);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/login';
      return;
    }
    if (session) {
      axios.get('/api/orders').then(res => {
        setOrders(res.data || []);
        setIsLoading(false);
      }).catch(err => {
        setIsLoading(false);
      });
    }
  }, [session, status]);

  const handleTrack = async () => {
    setError('');
    setTracked(null);
    if (!orderId.trim()) return;

    const foundLocal = orders.find((o) => o.orderId.toLowerCase() === orderId.trim().toLowerCase());
    if (foundLocal) {
      setTracked(foundLocal);
      return;
    }

    setIsSearching(true);
    try {
      const res = await axios.get(`/api/orders/${orderId.trim()}`);
      if (res.data) {
        setTracked(res.data);
      } else {
        setError('No order found with that ID.');
      }
    } catch (err) {
      setError('No order found with that ID. Please check and try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(orders.length / itemsPerPage);
  const paginatedOrders = orders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Order ID copied!");
  };

  return (
    <>
    <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AccountLayout>
      <div className="space-y-8">
        <div className="border-b border-[#272930]/20 pb-5">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">Track Order</h1>
          <p className="mt-1 text-sm text-black/60">Enter your order ID to track your shipment.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
            placeholder="e.g. ORD-2026-0041"
            className="flex-1 w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none font-mono transition-colors"
          />
          <button
            type="button"
            onClick={handleTrack}
            disabled={isSearching || isLoading}
            className="flex w-full sm:w-auto flex-shrink-0 items-center justify-center gap-2 bg-black px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black disabled:opacity-50"
          >
            <Search size={14} strokeWidth={1.75} />
            {isSearching ? 'Tracking...' : 'Track'}
          </button>
        </div>

        {error && <p className="text-[11px] text-[#B3261E]">{error}</p>}

        <div className="mb-8">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-black/60">All Orders</p>
          {isLoading ? (
            <LoadingState text="Loading orders…" className="py-12" />
          ) : orders.length > 0 ? (
            <div className="overflow-x-auto border border-[#272930]/20">
              <table className="w-full text-left text-sm text-black">
                <thead className="bg-black text-white text-[10px] font-bold uppercase tracking-[0.1em]">
                  <tr>
                    <th className="px-4 py-3 min-w-[130px]">Order ID</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10 font-mono">
                  {paginatedOrders.map((o) => (
                    <tr key={o._id} className="transition hover:bg-black/2">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setOrderId(o.orderId); handleTrack(); }}
                            className="text-black hover:underline"
                          >
                            {o.orderId}
                          </button>
                          <button
                            onClick={() => handleCopy(o.orderId)}
                            className="text-black/40 hover:text-black transition"
                            title="Copy Order ID"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-black/60 whitespace-nowrap">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-[12px] text-black/60">
                        {Array.from(new Set(o.items.map(i => i.product?.type).filter(Boolean))).join(", ") || "-"}
                      </td>
                      <td className="px-4 py-3 text-[12px] text-black/60">
                        {o.items.reduce((acc, item) => acc + (item.quantity || 1), 0)}
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap ${STATUS_STYLES[o.status] || STATUS_STYLES['Processing']}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-right">
                        ৳{o.total?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[#272930]/20 px-4 py-3 bg-black/2">
                  <span className="text-[11px] text-black/60">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, orders.length)} of {orders.length}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-1 text-black/50 hover:text-black disabled:opacity-30 transition"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1 text-black/50 hover:text-black disabled:opacity-30 transition"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="border-2 border-dashed border-[#272930]/20 p-8 text-center">
              <p className="text-sm text-black/60">You have no orders yet.</p>
            </div>
          )}
        </div>

        {tracked && <OrderTrackingTimeline order={tracked} />}
      </div>
    </AccountLayout>
    </>
  );
}