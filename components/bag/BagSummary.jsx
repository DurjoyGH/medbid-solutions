// components/bag/BagSummary.jsx
import Link from 'next/link';
import { ShieldCheck, Truck, Banknote } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import { allowCheckout } from '@/lib/client/checkoutAccess';

export function bagSubtotal(items) {
  return items.reduce((sum, item) => sum + (item.salePrice ?? item.price) * item.quantity, 0);
}

export default function BagSummary({ items }) {
  const subtotal = bagSubtotal(items);
  const savings = items.reduce((sum, item) => sum + (item.salePrice ? (item.price - item.salePrice) * item.quantity : 0), 0);
  const total = subtotal;

  return (
    <section aria-labelledby="summary-heading" className="card p-5 sm:p-6">
      <h2 id="summary-heading" className="font-display text-xl font-extrabold tracking-tight text-ink">
        Order Summary
      </h2>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-ink/65">Subtotal</dt>
          <dd className="price font-semibold text-ink">{formatPrice(subtotal)}</dd>
        </div>
        {savings > 0 ? (
          <div className="flex items-center justify-between text-success">
            <dt>You save</dt>
            <dd className="price font-semibold">−{formatPrice(savings)}</dd>
          </div>
        ) : null}
        <div className="flex items-start justify-between gap-4">
          <dt className="text-ink/65">Shipping</dt>
          <dd className="text-right text-ink/55">Calculated at checkout</dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-ink/65">Have a coupon?</dt>
          <dd className="text-right text-ink/55">Apply at checkout</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
          <dt className="font-semibold text-ink">Total</dt>
          <dd className="price font-display text-2xl font-extrabold text-ink">{formatPrice(total)}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-2.5">
        <Link href="/checkout" onClick={allowCheckout} className="btn btn-primary btn-lg btn-block">
          Proceed to Checkout
        </Link>
        <Link href="/shop" className="btn btn-outline btn-block">
          Continue Shopping
        </Link>
      </div>

      <ul className="mt-6 space-y-2.5 border-t border-ink/10 pt-5 text-[13px] text-ink/60">
        <li className="flex items-center gap-2.5">
          <ShieldCheck size={16} aria-hidden="true" className="shrink-0 text-ink" /> Secure checkout
        </li>
        <li className="flex items-center gap-2.5">
          <Banknote size={16} aria-hidden="true" className="shrink-0 text-ink" /> Cash on Delivery available
        </li>
        <li className="flex items-center gap-2.5">
          <Truck size={16} aria-hidden="true" className="shrink-0 text-ink" /> Multiple payment options
        </li>
      </ul>
    </section>
  );
}
