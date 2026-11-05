//pages/account/orders.js
import Head from 'next/head';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import AccountLayout from '@/components/account/AccountLayout';
import InvoiceModal from '@/components/account/InvoiceModal';
import { STATUS_STYLES } from '@/data/account/accountData';
import useConfirm from '@/hooks/useConfirm';
import { toast } from "sonner";
import LoadingState from '@/components/ui/LoadingState';

const CANCELLATION_WINDOW_MS = 12 * 60 * 60 * 1000; // FR-010: 12 hours

function OrderRow({ order}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState(order.pathao?.order_status || null);
  const [isTracking, setIsTracking] = useState(false);

  const orderAgeMs = Date.now() - new Date(order.createdAt).getTime();
  const isWithinCancelWindow = orderAgeMs <= CANCELLATION_WINDOW_MS;

  const handleTrack = async () => {
    setIsTracking(true);
    try {
      const res = await axios.get(`/api/orders/${order.orderId}/track`);
      setTrackingStatus(res.data.order_status);
    } catch (err) {
      console.error('Track failed', err);
    } finally {
      setIsTracking(false);
    }
  };

  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isCancelling, setIsCancelling] = useState(false);
  const handleCancelOrder = async () => {
    confirmDelete(async () => {
      setIsCancelling(true);
      try {
        await axios.patch(`/api/orders/${order.orderId}`, { status: 'Cancelled' });
        toast.success("Order cancelled successfully!");
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (err) {
        console.error('Failed to cancel order', err);
        toast.error(err.response?.data?.error || "Failed to cancel order");
      } finally {
        setIsCancelling(false);
      }
    }, "Are you sure you want to cancel this order? This action cannot be undone.", "Cancel Order", "Cancel");
  };

  return (
    <div className="border border-[#272930]/25">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-start justify-between gap-4 p-5 text-left transition hover:bg-black/3"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
          <div>
            <p className="font-mono text-base font-bold text-black">{order.orderId}</p>
            <p className="text-[11px] text-black/50">{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
          <span className={`w-fit px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${STATUS_STYLES[order.status] || STATUS_STYLES['Processing']}`}>
            {order.status}
          </span>
        </div>
        <div className="flex flex-shrink-0 items-center gap-4">
          <p className="text-sm font-mono font-bold text-black">৳{order.total.toLocaleString()}</p>
          {isOpen ? (
            <ChevronUp size={14} strokeWidth={1.75} className="text-black/60" />
          ) : (
            <ChevronDown size={14} strokeWidth={1.75} className="text-black/60" />
          )}
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-[#272930]/20 px-5 py-5">
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item._id} className="flex items-start gap-4">
                <div className="relative h-[72px] w-[56px] flex-shrink-0 overflow-hidden border border-[#272930]/20 bg-white">
                  <Image src={item.image} alt={item.name} fill sizes="56px" className="object-contain" />
                </div>
                <div className="flex flex-1 items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-sm text-black transition hover:text-[#B58900]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-black/50">
                      {item.colorLabel ? `${item.colorLabel} · ${item.sizeLabel}` : item.sizeLabel} · Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-mono text-black">
                    ৳{((item.salePrice ?? item.price) * item.quantity).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col items-stretch gap-3 border-t border-[#272930]/20 pt-5 sm:flex-row sm:items-center sm:flex-wrap">
            {order.status === 'Delivered' && (
              <Link
                href={`/account/orders/${order.orderId}/return`}
                className="w-full text-center border border-[#272930]/30 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#272930] transition hover:bg-[#272930]/5 sm:w-auto"
              >
                Request Return
              </Link>
            )}
            {order.status === 'Processing' && (
              isWithinCancelWindow ? (
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className="w-full border-2 border-[#B3261E] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#B3261E] transition hover:bg-[#B3261E]/5 disabled:opacity-50 sm:w-auto"
                >
                  {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                </button>
              ) : (
                <span className="w-full text-center text-[11px] text-black/40 sm:w-auto sm:text-left">
                  Cancellation window (12 hrs) has passed
                </span>
              )
            )}
            <button
              onClick={() => setShowInvoice(true)}
              className="w-full border border-[#272930]/30 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#272930] transition hover:bg-[#272930] hover:text-white sm:w-auto"
            >
              View Invoice
            </button>
            {order.pathao?.consignment_id ? (
              <button
                type="button"
                onClick={handleTrack}
                disabled={isTracking}
                className="w-full text-[11px] uppercase tracking-[0.1em] text-black/60 underline transition hover:text-black disabled:opacity-50 sm:w-auto sm:ml-auto"
              >
                {isTracking ? 'Checking...' : trackingStatus || 'Track Order'}
              </button>
            ) : order.status !== 'Cancelled' ? (
              <span className="w-full text-center text-[11px] text-black/40 sm:w-auto sm:ml-auto sm:text-right">Not yet dispatched</span>
            ) : null}
          </div>
        </div>
      )}

      {showInvoice && (
        <InvoiceModal order={order} onClose={() => setShowInvoice(false)} />
      )}
      <ConfirmModal />
    </div>
  );
}

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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

  if (isLoading) return <AccountLayout><LoadingState text="Loading orders…" className="py-10" /></AccountLayout>;

  return (
     <>
    <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AccountLayout>
      <div className="space-y-6">
        <div className="border-b border-[#272930]/20 pb-5">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">My Orders</h1>
          <p className="mt-1 text-sm text-black/60">{orders.length} orders placed</p>
        </div>

        {orders.length === 0 ? (
          <div className="py-16 text-center border-2 border-dashed border-[#272930]/20">
            <p className="text-sm text-black/60">You haven&apos;t placed any orders yet.</p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-black px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderRow key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
   </>
  );
}