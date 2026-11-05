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
import { STATUS_STYLES } from '@/data/account/accountData';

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

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="border-2 border-black bg-white p-6 shadow-[3px_3px_0px_0px_#272930]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#272930]/20/10 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xl md:text-2xl font-black text-black tracking-tight">
                {order.orderId}
              </span>
              <span
                className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-none ${
                  STATUS_STYLES[order.status] || STATUS_STYLES[order.status?.toLowerCase()] || 'bg-black text-white'
                }`}
              >
                {order.status}
              </span>
            </div>
            {orderPlacedTime && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-black/60 font-mono">
                <Clock size={13} className="text-black/40" />
                <span>Order Placed: </span>
                <strong className="text-black font-semibold">{formatDateTime(orderPlacedTime)}</strong>
              </p>
            )}
          </div>

          {order.paymentMethod && (
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-black/50 block">
                Payment Method
              </span>
              <span className="text-xs font-bold text-black uppercase font-mono">
                {order.paymentMethod}
              </span>
            </div>
          )}
        </div>

        {/* Status Timeline */}
        <div className="pt-6">
          <h2 className="mb-6 font-['Archivo'] text-xs font-black uppercase tracking-[0.2em] text-black/50">
            Order Progress & Status Timeline
          </h2>

          {isCancelled ? (
            <div className="mb-6 border-2 border-rose-500 bg-rose-50 p-4 text-rose-950">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 text-rose-600 flex-shrink-0" size={20} />
                <div className="space-y-1">
                  <p className="font-bold text-sm">Order Cancelled</p>
                  {cancelTime && (
                    <p className="text-xs text-rose-800 font-mono">
                      Cancelled on: <strong>{formatDateTime(cancelTime)}</strong>
                    </p>
                  )}
                  {cancelEntry?.note && (
                    <p className="text-xs text-rose-700 mt-1 italic">
                      Reason: &ldquo;{cancelEntry.note}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : isReturned ? (
            <div className="mb-6 border-2 border-purple-500 bg-purple-50 p-4 text-purple-950">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 text-purple-600 flex-shrink-0" size={20} />
                <div className="space-y-1">
                  <p className="font-bold text-sm">Order Returned</p>
                  <p className="text-xs text-purple-800">
                    This order has been marked as returned. Please contact support if you have questions regarding your refund.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Stepper */}
          <div className="relative pl-2 md:pl-4">
            {/* Vertical connector line */}
            <div className="absolute left-[23px] md:left-[31px] top-4 h-[calc(100%-48px)] w-[3px] bg-black/15" />

            <div className="space-y-7">
              {TRACK_STEPS.map((step, index) => {
                const Icon = step.icon;
                const isStepPassed = !isCancelled && index <= currentStep;
                const isCurrentActive = !isCancelled && index === currentStep;

                // Find matching history entry for this step
                const matchHistory = historyList
                  .filter((h) => {
                    const s = (h.status || '').toLowerCase();
                    if (step.id === 'placed') return s === 'placed';
                    if (step.id === 'confirmed') return s === 'confirmed' || s === 'processing';
                    if (step.id === 'shipped') return s === 'shipped' || s === 'out_for_delivery';
                    if (step.id === 'delivered') return s === 'delivered';
                    return s === step.id;
                  })
                  .slice(-1)[0];

                let stepTimestamp = matchHistory?.at;
                if (step.id === 'placed' && !stepTimestamp) {
                  stepTimestamp = order.placedAt || order.createdAt;
                }
                if (isStepPassed && !stepTimestamp && index === currentStep) {
                  stepTimestamp = order.updatedAt || order.placedAt;
                }

                const formattedStepTime = formatDateTime(stepTimestamp);

                return (
                  <div key={step.id} className="relative flex items-start gap-4 md:gap-5">
                    {/* Step Icon Indicator */}
                    <div
                      className={`relative z-10 flex h-9 w-9 md:h-10 md:w-10 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                        isCurrentActive
                          ? 'border-black bg-[#FFD400] text-black shadow-[2px_2px_0px_0px_#272930]'
                          : isStepPassed
                          ? 'border-black bg-black text-[#FFD400]'
                          : 'border-black/20 bg-white text-black/30'
                      }`}
                    >
                      <Icon size={18} strokeWidth={2.2} />
                    </div>

                    {/* Step Content */}
                    <div className="flex-1 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm md:text-base font-bold ${
                            isStepPassed ? 'text-black' : 'text-black/40'
                          }`}
                        >
                          {step.label}
                        </p>

                        {isCurrentActive && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#FFD400] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#272930] border border-[#272930]/30 shadow-[1px_1px_0px_0px_#272930]">
                            Current Status
                          </span>
                        )}
                      </div>

                      {/* Status Date & Time Changed */}
                      {formattedStepTime ? (
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-black/80 font-mono">
                          <Calendar size={13} className="text-black/50" />
                          <span>{formattedStepTime}</span>
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-black/40 italic">
                          {isStepPassed ? 'Completed' : 'Pending'}
                        </p>
                      )}

                      {/* Note or description */}
                      {matchHistory?.note &&
                        matchHistory.note !== 'Order placed' &&
                        !matchHistory.note.startsWith('Status changed from') && (
                          <p className="mt-1.5 text-xs text-black/70 bg-black/5 border border-black/10 px-2.5 py-1.5 rounded inline-block">
                            {matchHistory.note}
                          </p>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {order.pathao?.consignment_id && (
            <div className="mt-6 border-t border-[#272930]/20/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-black/60 font-medium">Courier Tracking Reference:</span>
              <span className="font-mono font-bold text-black bg-black/5 px-2.5 py-1 border border-black/15">
                {order.pathao.consignment_id}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Orders Summary Card */}
      <div className="border-2 border-black bg-white p-6 shadow-[3px_3px_0px_0px_#272930]">
        <div className="flex items-center justify-between border-b border-[#272930]/20/10 pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-black" />
            <h2 className="font-['Archivo'] text-base md:text-lg font-black uppercase tracking-tight text-black">
              Order Summary
            </h2>
          </div>
          <span className="text-xs font-bold text-black/50 uppercase tracking-wider font-mono">
            {order.items?.length || 0} {(order.items?.length || 0) === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* Customer & Order Metadata */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 bg-black/[0.02] border border-black/10 p-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-black/70">
              <User size={14} className="text-black/50 flex-shrink-0" />
              <span>Customer Name:</span>
              <strong className="text-black font-semibold">{customerName}</strong>
            </div>

            {customerPhone && (
              <div className="flex items-center gap-2 text-black/70 font-mono">
                <Phone size={14} className="text-black/50 flex-shrink-0" />
                <span>Phone:</span>
                <span className="text-black font-semibold">{customerPhone}</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            {orderPlacedTime && (
              <div className="flex items-center gap-2 text-black/70 font-mono">
                <Calendar size={14} className="text-black/50 flex-shrink-0" />
                <span>Order Time:</span>
                <span className="text-black font-semibold">{formatDateTime(orderPlacedTime)}</span>
              </div>
            )}

            {formattedAddress && (
              <div className="flex items-start gap-2 text-black/70">
                <MapPin size={14} className="text-black/50 mt-0.5 flex-shrink-0" />
                <span>Delivery:</span>
                <span className="text-black font-medium">{formattedAddress}</span>
              </div>
            )}
          </div>
        </div>

        {/* Products List */}
        <div className="mt-5 divide-y divide-black/10">
          {(order.items || []).map((item, idx) => {
            const { size, color } = getItemVariants(item);
            const itemPrice = Number(item.price || 0);
            const itemQty = Number(item.quantity || 1);
            const lineTotal = itemPrice * itemQty;
            const itemImage = item.image || item.product?.images?.[0]?.url || item.product?.images?.[0] || '/placeholder.png';

            return (
              <div key={item.id || item._id || idx} className="py-4 flex items-start gap-4">
                {/* Product Thumbnail */}
                <div className="h-16 w-16 flex-shrink-0 overflow-hidden border border-[#272930]/20 bg-black/5">
                  <img
                    src={itemImage}
                    alt={item.name || 'Product'}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/placeholder.png';
                    }}
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-black leading-snug line-clamp-2">
                    {item.slug ? (
                      <Link href={`/products/${item.slug}`} className="hover:underline">
                        {item.name || item.productNameSnapshot}
                      </Link>
                    ) : (
                      item.name || item.productNameSnapshot
                    )}
                  </p>

                  {/* Quantity */}
                  <p className="mt-1 text-xs text-black/60 font-mono">
                    Quantity: <strong className="text-black font-bold">{itemQty}</strong>
                  </p>

                  {/* Dynamic Size & Color (Only rendered if present) */}
                  {(size || color) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                      {size && (
                        <span className="inline-flex items-center gap-1 rounded bg-black/5 px-2 py-0.5 font-medium text-black border border-black/15">
                          Size: <strong>{size}</strong>
                        </span>
                      )}
                      {color && (
                        <span className="inline-flex items-center gap-1 rounded bg-black/5 px-2 py-0.5 font-medium text-black border border-black/15">
                          Color: <strong>{color}</strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Price and Line Total */}
                <div className="text-right flex-shrink-0 font-mono">
                  <p className="text-sm font-bold text-black">
                    ৳{lineTotal.toLocaleString()}
                  </p>
                  {itemQty > 1 && (
                    <p className="text-[11px] text-black/50">
                      ৳{itemPrice.toLocaleString()} each
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Total Taka Breakdown (Product + Shipping) */}
        <div className="mt-6 border-t border-[#272930]/20 pt-4 space-y-2.5 font-mono text-sm">
          <div className="flex justify-between text-black/70">
            <span>Product Subtotal</span>
            <span className="font-semibold text-black">৳{subtotal.toLocaleString()}</span>
          </div>

          <div className="flex justify-between text-black/70">
            <span>Shipping / Delivery Fee</span>
            <span className="font-semibold text-black">৳{shippingCost.toLocaleString()}</span>
          </div>

          {discountTotal > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Coupon / Discount</span>
              <span className="font-semibold">-৳{discountTotal.toLocaleString()}</span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#272930]/20 pt-3 font-sans">
            <div>
              <span className="text-base font-black text-black uppercase tracking-tight block">
                Total Taka
              </span>
              <span className="text-[11px] text-black/50 font-normal font-mono">
                (Product + Shipping)
              </span>
            </div>
            <span className="font-mono text-xl md:text-2xl font-black text-black">
              ৳{grandTotal.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

