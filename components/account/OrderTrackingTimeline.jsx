// components/account/OrderTrackingTimeline.jsx
import Link from 'next/link';
import {
  Clock,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Calendar,
  User,
  ShoppingBag,
  MapPin,
  Phone,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import StatusPill from '@/components/ui/StatusPill';
import { formatPrice } from '@/utils/format';

const TRACK_STEPS = [
  { id: 'placed', label: 'Order Placed', icon: Clock, desc: 'We have received your order' },
  { id: 'confirmed', label: 'Confirmed', icon: Package, desc: 'Order verified and confirmed' },
  { id: 'shipped', label: 'Shipped', icon: Truck, desc: 'Handed over to courier for delivery' },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle, desc: 'Package delivered successfully' },
];

const STATUS_STEP_MAP = {
  placed: 0,
  Placed: 0,
  confirmed: 1,
  Confirmed: 1,
  processing: 1,
  Processing: 1,
  shipped: 2,
  Shipped: 2,
  out_for_delivery: 2,
  'Out for Delivery': 2,
  delivered: 3,
  Delivered: 3,
};

function formatDateTime(dateVal) {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return null;

  const datePart = d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return `${datePart} at ${timePart}`;
}

function getItemVariants(item) {
  const rawSize = item.sizeLabel || item.sizeSnapshot || '';
  const rawColor = item.colorLabel || item.colorSnapshot || '';

  const cleanSize = typeof rawSize === 'string' ? rawSize.trim() : '';
  const cleanColor = typeof rawColor === 'string' ? rawColor.trim() : '';

  const isInvalid = (val) =>
    !val || ['no size', 'none', 'null', 'undefined', 'n/a', '-', 'default'].includes(val.toLowerCase());

  const size = isInvalid(cleanSize) ? null : cleanSize;
  const color = isInvalid(cleanColor) ? null : cleanColor;

  return { size, color };
}

export default function OrderTrackingTimeline({ order }) {
  if (!order) return null;

  const statusKey = (order.status || '').toLowerCase();
  const isCancelled = statusKey === 'cancelled';
  const isReturned = statusKey === 'returned';
  const currentStep = STATUS_STEP_MAP[order.status] ?? (isCancelled ? -1 : 0);

  // Status history list
  const historyList = Array.isArray(order.statusHistory) ? order.statusHistory : [];

  // Cancellation details if cancelled
  const cancelEntry = isCancelled
    ? historyList.slice().reverse().find((h) => (h.status || '').toLowerCase() === 'cancelled')
    : null;
  const cancelTime = cancelEntry?.at || order.cancelledAt || order.updatedAt;

  // Customer & Shipping details
  const customerName =
    order.shippingAddressSnapshot?.fullName ||
    order.guestName ||
    order.user?.name ||
    'Customer';

  const customerPhone =
    order.shippingAddressSnapshot?.phone ||
    order.guestPhone ||
    order.altPhone ||
    order.whatsapp ||
    '';

  const shippingAddress = order.shippingAddressSnapshot;
  const formattedAddress = shippingAddress
    ? [shippingAddress.address, shippingAddress.area, shippingAddress.zone, shippingAddress.city]
        .filter(Boolean)
        .join(', ')
    : null;

  const orderPlacedTime = order.placedAt || order.createdAt || historyList[0]?.at;

  // Financials
  const subtotal = Number(order.subtotal || 0);
  const shippingCost = Number(order.shippingCost || 0);
  const discountTotal = Number(order.discountTotal || 0);
  const grandTotal = Number(order.grandTotal ?? order.total ?? (subtotal + shippingCost - discountTotal));

  const stepEntry = (step) =>
    historyList
      .filter((h) => {
        const st = (h.status || '').toLowerCase();
        if (step.id === 'placed') return st === 'placed';
        if (step.id === 'confirmed') return st === 'confirmed' || st === 'processing';
        if (step.id === 'shipped') return st === 'shipped' || st === 'out_for_delivery';
        if (step.id === 'delivered') return st === 'delivered';
        return st === step.id;
      })
      .slice(-1)[0];

  return (
    <div className="space-y-5">
      <section aria-labelledby="tracking-heading" className="card overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 bg-mist/60 p-5 sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="tracking-heading" className="font-mono text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {order.orderId}
              </h2>
              <StatusPill status={order.status} />
            </div>
            {orderPlacedTime && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink/60">
                <Clock size={14} aria-hidden="true" /> Order Placed: <strong className="font-semibold text-ink">{formatDateTime(orderPlacedTime)}</strong>
              </p>
            )}
          </div>
          {order.paymentMethod && (
            <div className="sm:text-right">
              <p className="text-xs text-ink/55">Payment Method</p>
              <p className="text-sm font-semibold text-ink">{order.paymentMethod}</p>
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="mb-5 text-sm font-semibold text-ink/60">Order Progress & Status Timeline</h3>

          {isCancelled ? (
            <div className="mb-6 flex items-start gap-3 rounded-xl bg-danger/[0.06] p-4 text-ink ring-1 ring-inset ring-danger/25" role="status">
              <XCircle className="mt-0.5 shrink-0 text-danger" size={20} aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-danger">Order Cancelled</p>
                {cancelTime && (
                  <p className="text-[13px] text-ink/70">
                    Cancelled on: <strong>{formatDateTime(cancelTime)}</strong>
                  </p>
                )}
                {cancelEntry?.note && <p className="text-[13px] text-ink/70">Reason: &ldquo;{cancelEntry.note}&rdquo;</p>}
              </div>
            </div>
          ) : isReturned ? (
            <div className="mb-6 flex items-start gap-3 rounded-xl bg-mist p-4 ring-1 ring-inset ring-ink/10" role="status">
              <AlertCircle className="mt-0.5 shrink-0 text-ink/60" size={20} aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-semibold">Order Returned</p>
                <p className="text-[13px] text-ink/65">This order has been marked as returned. Please contact support if you have questions regarding your refund.</p>
              </div>
            </div>
          ) : null}

          <ol className="relative">
            {TRACK_STEPS.map((step, index) => {
              const Icon = step.icon;
              const isStepPassed = !isCancelled && index <= currentStep;
              const isCurrentActive = !isCancelled && index === currentStep;
              const matchHistory = stepEntry(step);
              let stepTimestamp = matchHistory?.at;
              if (step.id === 'placed' && !stepTimestamp) stepTimestamp = order.placedAt || order.createdAt;
              if (isStepPassed && !stepTimestamp && index === currentStep) stepTimestamp = order.updatedAt || order.placedAt;
              const formattedStepTime = formatDateTime(stepTimestamp);
              const isLast = index === TRACK_STEPS.length - 1;

              return (
                <li key={step.id} className="relative flex gap-4 pb-7 last:pb-0" aria-current={isCurrentActive ? 'step' : undefined}>
                  {!isLast ? (
                    <span aria-hidden="true" className={`absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${!isCancelled && index < currentStep ? 'bg-ink' : 'bg-ink/15'}`} />
                  ) : null}
                  <span
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      isCurrentActive ? 'bg-signal text-ink ring-4 ring-signal/30' : isStepPassed ? 'bg-ink text-signal' : 'bg-white text-ink/30 ring-1 ring-inset ring-ink/15'
                    }`}
                  >
                    <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 pt-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-[15px] font-semibold ${isStepPassed ? 'text-ink' : 'text-ink/40'}`}>{step.label}</p>
                      {isCurrentActive && <span className="badge bg-signal text-ink">Current Status</span>}
                    </div>
                    {formattedStepTime ? (
                      <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink/65">
                        <Calendar size={13} aria-hidden="true" /> {formattedStepTime}
                      </p>
                    ) : (
                      <p className="mt-1 text-[13px] text-ink/40">{isStepPassed ? 'Completed' : 'Pending'}</p>
                    )}
                    {matchHistory?.note && matchHistory.note !== 'Order placed' && !matchHistory.note.startsWith('Status changed from') && (
                      <p className="mt-2 inline-block rounded-lg bg-mist px-3 py-1.5 text-[13px] text-ink/75">{matchHistory.note}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {order.pathao?.consignment_id && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-4 text-sm">
              <span className="text-ink/60">Courier Tracking Reference:</span>
              <span className="rounded-md bg-mist px-2.5 py-1 font-mono font-semibold text-ink">{order.pathao.consignment_id}</span>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="summary-heading-track" className="card p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-ink/10 pb-4">
          <h2 id="summary-heading-track" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <ShoppingBag size={18} aria-hidden="true" /> Order Summary
          </h2>
          <span className="text-[13px] text-ink/55">
            {order.items?.length || 0} {(order.items?.length || 0) === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-mist p-4 text-[13px] md:grid-cols-2">
          <div className="flex items-center gap-2">
            <User size={14} aria-hidden="true" className="shrink-0 text-ink/50" />
            <dt className="text-ink/60">Customer Name:</dt>
            <dd className="font-semibold">{customerName}</dd>
          </div>
          {orderPlacedTime && (
            <div className="flex items-center gap-2">
              <Calendar size={14} aria-hidden="true" className="shrink-0 text-ink/50" />
              <dt className="text-ink/60">Order Time:</dt>
              <dd className="font-semibold">{formatDateTime(orderPlacedTime)}</dd>
            </div>
          )}
          {customerPhone && (
            <div className="flex items-center gap-2">
              <Phone size={14} aria-hidden="true" className="shrink-0 text-ink/50" />
              <dt className="text-ink/60">Phone:</dt>
              <dd className="tabular font-semibold">{customerPhone}</dd>
            </div>
          )}
          {formattedAddress && (
            <div className="flex items-start gap-2">
              <MapPin size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-ink/50" />
              <dt className="text-ink/60">Delivery:</dt>
              <dd className="font-medium">{formattedAddress}</dd>
            </div>
          )}
        </dl>

        <ul className="mt-4 divide-y divide-ink/10">
          {(order.items || []).map((item, idx) => {
            const { size, color } = getItemVariants(item);
            const itemPrice = Number(item.price || 0);
            const itemQty = Number(item.quantity || 1);
            const itemImage = item.image || item.product?.images?.[0]?.url || item.product?.images?.[0] || '/placeholder.png';
            return (
              <li key={item.id || item._id || idx} className="flex items-start gap-4 py-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-mist">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={itemImage}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    className="h-full w-full object-contain p-1 mix-blend-multiply"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/placeholder.png';
                    }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug">
                    {item.slug ? (
                      <Link href={`/products/${item.slug}`} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
                        {item.name || item.productNameSnapshot}
                      </Link>
                    ) : (
                      item.name || item.productNameSnapshot
                    )}
                  </p>
                  <p className="mt-1 text-xs text-ink/60">
                    Quantity: <strong className="text-ink">{itemQty}</strong>
                  </p>
                  {(size || color) && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                      {size && <span className="rounded-md bg-mist px-2 py-0.5">Size: <strong>{size}</strong></span>}
                      {color && <span className="rounded-md bg-mist px-2 py-0.5">Color: <strong>{color}</strong></span>}
                    </div>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="price text-sm font-semibold">{formatPrice(itemPrice * itemQty)}</p>
                  {itemQty > 1 && <p className="price text-[11px] text-ink/50">{formatPrice(itemPrice)} each</p>}
                </div>
              </li>
            );
          })}
        </ul>

        <dl className="mt-4 space-y-2.5 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/65">Product Subtotal</dt>
            <dd className="price font-semibold">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/65">Shipping / Delivery Fee</dt>
            <dd className="price font-semibold">{formatPrice(shippingCost)}</dd>
          </div>
          {discountTotal > 0 && (
            <div className="flex justify-between text-success">
              <dt>Coupon / Discount</dt>
              <dd className="price font-semibold">−{formatPrice(discountTotal)}</dd>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-ink/10 pt-3">
            <dt>
              <span className="block font-semibold">Total Taka</span>
              <span className="text-xs text-ink/50">(Product + Shipping)</span>
            </dt>
            <dd className="price font-display text-2xl font-extrabold">{formatPrice(grandTotal)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
