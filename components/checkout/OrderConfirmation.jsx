// components/checkout/OrderConfirmation.jsx — shown in place of the checkout
// form once an order is placed. Figures come from the saved order.
import Image from 'next/image';
import Link from 'next/link';
import { Check, Truck } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import { formatAddress, variantLabel } from '@/utils/variant';
import usePublicSettings from '@/hooks/usePublicSettings';
import { deliveryArea, deliveryOption } from '@/lib/orders/delivery';

function Summary({ order }) {
  const address = order.shippingAddressSnapshot || {};
  return (
    <section aria-labelledby="confirmation-summary" className="card min-w-0 px-5 py-6 text-left sm:px-8">
      <h2 id="confirmation-summary" className="font-display text-lg font-extrabold tracking-tight">
        Order Summary
      </h2>

      <ul className="mt-3 divide-y divide-ink/10">
        {order.items.map((item) => (
          <li key={item._id} className="flex items-center gap-3.5 py-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-mist">
              <Image src={item.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm leading-snug">{item.name}</p>
              <p className="mt-0.5 text-xs text-ink/55">{[variantLabel(item), `Qty: ${item.quantity}`].filter(Boolean).join(' · ')}</p>
            </div>
            <p className="price shrink-0 text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 border-t border-ink/10 pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-ink/65">Subtotal</dt>
          <dd className="price">{formatPrice(order.subtotal)}</dd>
        </div>
        {order.discountTotal > 0 && (
          <div className="flex justify-between gap-4 text-success">
            <dt>Discount {order.couponCode ? `(${order.couponCode})` : ''}</dt>
            <dd className="price">−{formatPrice(order.discountTotal)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-ink/65">Shipping</dt>
          <dd className="price">{formatPrice(order.shippingCost)}</dd>
        </div>
        {order.taxTotal > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Tax</dt>
            <dd className="price">{formatPrice(order.taxTotal)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-4 border-t border-ink/10 pt-3">
          <dt className="font-semibold">Total ({order.paymentMethod})</dt>
          <dd className="price font-display text-xl font-extrabold">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <div className="mt-4 rounded-lg bg-mist px-4 py-3 text-sm">
        <p className="font-semibold">Delivering to {address.fullName}</p>
        <p className="mt-0.5 text-ink/65">{formatAddress(address)}</p>
        <p className="tabular text-ink/65">{address.phone}</p>
      </div>
    </section>
  );
}

export default function OrderConfirmation({ firstName, orderNumber, order, trackHref }) {
  const settings = usePublicSettings();
  const address = order?.shippingAddressSnapshot;
  const days = deliveryOption(deliveryArea(address?.cityId, address?.zoneId), settings)?.days;

  return (
    <div className="container-page py-8 sm:py-14">
      {/* Side by side on a wide screen: the confirmation on the left, what was ordered on the right. */}
      <div className={`mx-auto grid animate-fade-in grid-cols-1 items-start gap-5 ${order ? 'max-w-5xl lg:grid-cols-2 lg:gap-8' : 'max-w-xl'}`}>
        <div className="card min-w-0 px-6 py-8 text-center sm:px-10 lg:sticky lg:top-24">
          <div role="status">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-signal text-ink">
              <Check size={32} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <h1 className="heading-display mt-6 text-3xl sm:text-4xl">Order Confirmed</h1>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink/65">
              Thank you, {firstName}. Your order has been placed{days ? ` and will be delivered within ${days} business days` : ''}.
            </p>
            {orderNumber && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-lg bg-mist px-4 py-2 text-sm">
                <span className="text-ink/55">Order No.</span>
                <span className="font-mono font-bold">{orderNumber}</span>
              </p>
            )}
            <p className="mt-4 text-[13px] text-ink/55">You&apos;ll receive a confirmation call shortly.</p>
          </div>

          <Link href={trackHref} className="btn btn-signal btn-lg btn-block mt-6">
            <Truck size={17} aria-hidden="true" /> Track Order
          </Link>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link href="/shop" className="btn btn-primary btn-lg">
              Continue Shopping
            </Link>
            <Link href="/" className="btn btn-outline btn-lg">
              Go to Home
            </Link>
          </div>
        </div>

        {order ? <Summary order={order} /> : null}
      </div>
    </div>
  );
}
