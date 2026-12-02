//pages/account/orders.js
import Head from 'next/head';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, Package, FileText, RotateCcw, XCircle, Truck } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import AccountLayout from '@/components/account/AccountLayout';
import InvoiceModal from '@/components/account/InvoiceModal';
import StatusPill from '@/components/ui/StatusPill';
import EmptyState from '@/components/ui/EmptyState';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import { AccountSkeletonContent } from '@/components/account/AccountSkeletons';
import { formatDate, formatPrice } from '@/utils/format';
import useConfirm from '@/hooks/useConfirm';
import usePublicSettings from '@/hooks/usePublicSettings';
import { CUSTOMER_CANCELLABLE_STATUSES } from '@/lib/orders/status';
import { variantLabel } from '@/utils/variant';
import { toast } from "sonner";

function OrderRow({ order}) {
  const windowHours = usePublicSettings()?.cancellationWindowHours;
  const [isOpen, setIsOpen] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState(order.pathao?.order_status || null);
  const [isTracking, setIsTracking] = useState(false);

  const orderAgeMs = Date.now() - new Date(order.createdAt).getTime();
  const isWithinCancelWindow = windowHours > 0 && orderAgeMs <= windowHours * 60 * 60 * 1000;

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
        await axios.patch(`/api/orders/${order.orderId}`, { status: 'cancelled' });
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
    }, "Are you sure you want to cancel this order? This action cannot be undone.", "Cancel this order?", "Yes, cancel order");
  };

  const panelId = `order-${order.orderId}`;

  return (
    <li className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-mist/60 sm:p-5"
      >
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
          <div className="min-w-0">
            <p className="truncate font-mono text-[15px] font-bold text-ink">{order.orderId}</p>
            <p className="mt-0.5 text-xs text-ink/55">
              {formatDate(order.createdAt)} · {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          <StatusPill status={order.status} className="w-fit" />
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <p className="price font-display text-lg font-bold text-ink">{formatPrice(order.total)}</p>
          <ChevronDown size={18} aria-hidden="true" className={`text-ink/50 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div id={panelId} className="border-t border-ink/10 p-4 sm:p-5">
          <ul className="divide-y divide-ink/10">
            {order.items.map((item) => (
              <li key={item._id} className="flex items-start gap-4 py-3 first:pt-0">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-mist">
                  <Image src={item.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" />
                </div>
                <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/products/${item.slug}`} className="line-clamp-2 text-sm font-medium text-ink hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink/55">
                      {[variantLabel(item), `Qty: ${item.quantity}`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <p className="price shrink-0 text-sm font-semibold text-ink">{formatPrice((item.salePrice ?? item.price) * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-ink/10 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
            {order.status === 'Delivered' && (
              <Link href={`/account/orders/${order.orderId}/return`} className="btn btn-outline btn-sm">
                <RotateCcw size={14} aria-hidden="true" /> Request Return
              </Link>
            )}
            {CUSTOMER_CANCELLABLE_STATUSES.includes(order.status) && windowHours !== undefined &&
              (isWithinCancelWindow ? (
                <button type="button" onClick={handleCancelOrder} disabled={isCancelling} className="btn btn-danger btn-sm">
                  <XCircle size={14} aria-hidden="true" /> {isCancelling ? 'Cancelling…' : 'Cancel Order'}
                </button>
              ) : (
                <span className="text-xs text-ink/50">{windowHours > 0 ? `The ${windowHours}-hour cancellation window has passed` : 'Online cancellation is not available'}</span>
              ))}
            <button type="button" onClick={() => setShowInvoice(true)} className="btn btn-outline btn-sm">
              <FileText size={14} aria-hidden="true" /> View Invoice
            </button>
            {order.pathao?.consignment_id ? (
              <button type="button" onClick={handleTrack} disabled={isTracking} className="btn btn-ghost btn-sm sm:ml-auto">
                <Truck size={14} aria-hidden="true" /> {isTracking ? 'Checking…' : trackingStatus || 'Track Order'}
              </button>
            ) : !['cancelled', 'returned', 'delivered'].includes(order.status) ? (
              <span className="text-xs text-ink/50 sm:ml-auto">Not yet dispatched</span>
            ) : null}
          </div>
        </div>
      )}

      {showInvoice && <InvoiceModal order={order} onClose={() => setShowInvoice(false)} />}
      <ConfirmModal />
    </li>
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

  if (isLoading) {
    return (
      <AccountLayout>
        <AccountSkeletonContent variant="list" label="Loading orders…" />
      </AccountLayout>
    );
  }

  return (
    <>
      <Head>
        <title>My Orders | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader title="My Orders" description={`${orders.length} orders placed`} />
        {orders.length === 0 ? (
          <EmptyState icon={Package} title="No orders yet" description="You haven't placed any orders yet." action={{ label: 'Shop Now', href: '/shop' }} />
        ) : (
          <ul className="space-y-3">
            {orders.map((order) => (
              <OrderRow key={order._id} order={order} />
            ))}
          </ul>
        )}
      </AccountLayout>
    </>
  );
}
