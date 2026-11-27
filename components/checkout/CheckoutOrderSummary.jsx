// components/checkout/CheckoutOrderSummary.jsx
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Tag, Truck, CheckCircle2 } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import axios from 'axios';
import usePublicSettings from '@/hooks/usePublicSettings';
import { shippingCharge, taxCharge } from '@/lib/orders/pricing';
import { toast } from 'sonner';
import PaymentMethodSelector from './PaymentMethodSelector';
import ShippingMethodSelector from './ShippingMethodSelector';

export default function CheckoutOrderSummary({
   items, shippingFee, loadingFee, cityName, agreedToTerms, onAgreeChange, onSummaryChange,
   paymentMethod, onPaymentMethodChange, shippingMethod, onShippingMethodChange,
 }) {
  const [promoCode, setPromoCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const settings = usePublicSettings();
  const shippingLabel = cityName || null;

  const subtotal = items.reduce((sum, item) => {
    return sum + (item.salePrice ?? item.price) * item.quantity;
  }, 0);

  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'Percentage'
      ? Math.round(subtotal * (appliedCoupon.value / 100))
      : appliedCoupon.value
    : 0;

  const finalDiscount = Math.min(discountAmount, subtotal);
  const merchandise = subtotal - finalDiscount;
  const shippingPrice = shippingFee === null || !settings ? shippingFee : shippingCharge(shippingFee, merchandise, settings);
  const tax = settings ? taxCharge(merchandise, settings) : 0;
  const total = merchandise + (shippingPrice ?? 0) + tax;

  useEffect(() => {
    if (onSummaryChange) {
      onSummaryChange({
        subtotal,
        discountAmount: finalDiscount,
        couponCode: appliedCoupon?.code || '',
        shippingFee: shippingPrice || 0,
        total
      });
    }
  }, [subtotal, finalDiscount, appliedCoupon, shippingPrice, total, onSummaryChange]);

  const handleApplyPromo = async () => {
    setPromoError('');
    if (!promoCode.trim()) {
      setPromoError('Please enter a coupon code.');
      return;
    }

    setIsApplying(true);
    try {
      const res = await axios.post('/api/coupons/validate', {
        code: promoCode,
        subtotal
      });
      setAppliedCoupon(res.data.coupon);
      setPromoCode('');
      toast.success(`${res.data.coupon.code} applied!`);
    } catch (err) {
      setAppliedCoupon(null);
      setPromoError(err.response?.data?.error || 'Failed to apply coupon');
    } finally {
      setIsApplying(false);
    }
  };

  const linkCls = 'font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-signal hover:decoration-2';

  return (
    <div className="space-y-3">
      <section aria-labelledby="checkout-summary-heading" className="card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id="checkout-summary-heading" className="font-display text-lg font-extrabold tracking-tight">
            Order Summary
          </h2>
          <Link href="/bag" className="text-sm font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
            Modify
          </Link>
        </div>

        {/* Top/right padding keeps the quantity badges inside the scroll area. */}
        <ul className="mt-2 max-h-72 space-y-3.5 overflow-y-auto overscroll-contain pr-2 pt-2" data-lenis-prevent="true">
          {items.map((item) => {
            const displayPrice = item.salePrice ?? item.price;
            return (
              <li key={item.id} className="flex items-start gap-3.5">
                <div className="relative h-16 w-14 shrink-0 rounded-lg bg-mist">
                  <Image src={item.image} alt="" fill sizes="56px" className="rounded-lg object-contain p-1 mix-blend-multiply" />
                  <span className="tabular absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-signal" aria-label={`Quantity ${item.quantity}`}>
                    {item.quantity}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm leading-snug text-ink">{item.name}</p>
                    <p className="mt-0.5 text-xs text-ink/55">
                      {item.sizeLabel ? `${item.sizeLabel} · ` : ''}Qty: {item.quantity}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {item.salePrice && <p className="price text-[11px] text-ink/40 line-through">{formatPrice(item.price * item.quantity)}</p>}
                    <p className="price text-sm font-semibold">{formatPrice(displayPrice * item.quantity)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 border-t border-ink/10 pt-5">
          <label htmlFor="coupon-code" className="field-label">
            Coupon code
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                id="coupon-code"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyPromo();
                  }
                }}
                placeholder="Enter coupon code"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={promoError ? 'true' : undefined}
                aria-describedby={promoError ? 'coupon-error' : undefined}
                className="field pl-9 font-mono uppercase placeholder:font-sans placeholder:normal-case"
              />
            </div>
            <button type="button" onClick={handleApplyPromo} disabled={isApplying} aria-busy={isApplying || undefined} className="btn btn-outline">
              {isApplying ? 'Applying…' : 'Apply'}
            </button>
          </div>
          {promoError && (
            <p id="coupon-error" role="alert" className="field-error">
              {promoError}
            </p>
          )}
          {appliedCoupon && (
            <p className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-success" role="status">
              <CheckCircle2 size={15} aria-hidden="true" />
              {appliedCoupon.code} applied — {appliedCoupon.type === 'Percentage' ? `${appliedCoupon.value}%` : formatPrice(appliedCoupon.value)} off
            </p>
          )}
        </div>

        <dl className="mt-5 space-y-2.5 border-t border-ink/10 pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Subtotal</dt>
            <dd className="price">{formatPrice(subtotal)}</dd>
          </div>
          {finalDiscount > 0 && (
            <div className="flex justify-between gap-4 text-success">
              <dt>Discount ({appliedCoupon?.code})</dt>
              <dd className="price">−{formatPrice(finalDiscount)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Shipping {shippingLabel ? `(${shippingLabel})` : ''}</dt>
            <dd className="price">{loadingFee ? 'Calculating…' : shippingPrice === null ? <span className="text-ink/45">Select district</span> : shippingPrice === 0 ? <span className="font-semibold text-success">Free</span> : formatPrice(shippingPrice)}</dd>
          </div>
          {tax > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-ink/65">{settings.taxName} ({settings.taxRate}%)</dt>
              <dd className="price">{formatPrice(tax)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t border-ink/10 pt-3">
            <dt className="font-semibold">Total</dt>
            <dd className="price font-display text-2xl font-extrabold" aria-live="polite">
              {formatPrice(total)}
            </dd>
          </div>
        </dl>

        {shippingPrice !== null && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-mist px-3 py-2.5 text-[13px] text-ink/70">
            <Truck size={15} aria-hidden="true" className="shrink-0" />
            Delivery to {cityName} within {cityName?.toLowerCase().includes('dhaka') ? '1–2' : '3–5'} business days
          </p>
        )}
      </section>

      <section aria-labelledby="ship-method-heading" className="card p-5 sm:p-6">
        <h2 id="ship-method-heading" className="mb-4 font-display text-lg font-extrabold tracking-tight">
          Shipping Method
        </h2>
        <ShippingMethodSelector value={shippingMethod} onChange={onShippingMethodChange} />
      </section>

      <section aria-labelledby="pay-method-heading" className="card p-5 sm:p-6">
        <h2 id="pay-method-heading" className="mb-4 font-display text-lg font-extrabold tracking-tight">
          Payment Method
        </h2>
        <PaymentMethodSelector value={paymentMethod} onChange={onPaymentMethodChange} />
      </section>

      <label className="card flex cursor-pointer items-start gap-3 p-4 sm:p-5">
        <input type="checkbox" checked={agreedToTerms} onChange={(e) => onAgreeChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="text-[13px] leading-relaxed text-ink/70">
          I agree to the{' '}
          <Link href="/terms-of-service" className={linkCls}>
            Terms & Conditions
          </Link>
          ,{' '}
          <Link href="/returns" className={linkCls}>
            Refund Policy
          </Link>{' '}
          and{' '}
          <Link href="/privacy-policy" className={linkCls}>
            Privacy Policy
          </Link>{' '}
          of MedBid Solutions.
        </span>
      </label>
    </div>
  );
}
