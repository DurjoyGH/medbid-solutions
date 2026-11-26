import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { Search, Copy, ChevronLeft, ChevronRight, Package } from 'lucide-react';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import AccountLayout from '@/components/account/AccountLayout';
import OrderTrackingTimeline from '@/components/account/OrderTrackingTimeline';
import StatusPill from '@/components/ui/StatusPill';
import EmptyState from '@/components/ui/EmptyState';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { formatDate, formatPrice } from '@/utils/format';
import { toast } from 'sonner';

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

  // Accepts an explicit id so clicking an order row tracks that order
  // immediately (state from setOrderId isn't available until next render).
  const handleTrack = async (explicitId) => {
    const query = (typeof explicitId === 'string' ? explicitId : orderId).trim();
    setError('');
    setTracked(null);
    if (!query) return;

    const foundLocal = orders.find((o) => o.orderId.toLowerCase() === query.toLowerCase());
    if (foundLocal) {
      setTracked(foundLocal);
      return;
    }

    setIsSearching(true);
    try {
      const res = await axios.get(`/api/orders/${query}`);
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

  // ?id=ORD-7 (the "Track Order" button after checkout) opens that order.
  const router = useRouter();
  const openedFromLink = useRef(false);
  useEffect(() => {
    const id = router.query.id;
    if (openedFromLink.current || isLoading || typeof id !== 'string') return;
    openedFromLink.current = true;
    setOrderId(id);
    handleTrack(id);
  }, [isLoading, router.query.id]);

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
        <title>Track Order | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader title="Track Order" description="Enter your order ID to track your shipment." />

        <form
          className="card flex flex-col gap-3 p-4 sm:flex-row sm:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
        >
          <label htmlFor="track-order-id" className="sr-only">
            Order ID
          </label>
          <input
            id="track-order-id"
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. ORD-2026-0041"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'track-error' : undefined}
            className="field flex-1 font-mono"
          />
          <button type="submit" disabled={isSearching || isLoading} aria-busy={isSearching || undefined} className="btn btn-primary">
            <Search size={16} aria-hidden="true" />
            {isSearching ? 'Tracking…' : 'Track'}
          </button>
        </form>
        {error && (
          <p id="track-error" role="alert" className="field-error">
            {error}
          </p>
        )}

        {tracked && (
          <div className="mt-6">
            <OrderTrackingTimeline order={tracked} />
          </div>
        )}

        <section aria-labelledby="all-orders-heading" className="mt-8">
          <h2 id="all-orders-heading" className="mb-4 font-display text-lg font-extrabold tracking-tight">
            All Orders
          </h2>
          {isLoading ? (
            <TableSkeleton rows={4} columns={5} />
          ) : orders.length > 0 ? (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-mist text-xs font-semibold text-ink/60">
                    <tr>
                      <th scope="col" className="px-4 py-3">Order ID</th>
                      <th scope="col" className="px-4 py-3">Date</th>
                      <th scope="col" className="px-4 py-3">Type</th>
                      <th scope="col" className="px-4 py-3">Items</th>
                      <th scope="col" className="px-4 py-3">Status</th>
                      <th scope="col" className="px-4 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {paginatedOrders.map((o) => (
                      <tr key={o._id} className="transition-colors hover:bg-mist/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setOrderId(o.orderId);
                                handleTrack(o.orderId);
                              }}
                              className="rounded font-mono font-semibold text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-signal hover:decoration-2"
                            >
                              {o.orderId}
                            </button>
                            <button type="button" onClick={() => handleCopy(o.orderId)} aria-label={`Copy order ID ${o.orderId}`} className="flex h-8 w-8 items-center justify-center rounded-md text-ink/40 hover:bg-mist hover:text-ink">
                              <Copy size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-ink/60">{formatDate(o.createdAt)}</td>
                        <td className="px-4 py-3 text-ink/60">{Array.from(new Set(o.items.map((i) => i.productType).filter(Boolean))).join(', ') || '—'}</td>
                        <td className="tabular px-4 py-3 text-ink/60">{o.items.reduce((acc, item) => acc + (item.quantity || 1), 0)}</td>
                        <td className="px-4 py-3">
                          <StatusPill status={o.status} />
                        </td>
                        <td className="price px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-ink/10 bg-mist/50 px-4 py-2.5">
                  <span className="tabular text-xs text-ink/60">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, orders.length)} of {orders.length}
                  </span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-white disabled:opacity-30">
                      <ChevronLeft size={16} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-white disabled:opacity-30">
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyState icon={Package} title="You have no orders yet." action={{ label: 'Shop Now', href: '/shop' }} />
          )}
        </section>
      </AccountLayout>
    </>
  );
}
