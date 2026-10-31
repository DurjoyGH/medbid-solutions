// components/checkout/CheckoutOrderSummary.jsx
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Tag, Truck, CheckCircle } from 'lucide-react';
import axios from 'axios';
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

  const shippingPrice = shippingFee;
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
  const total = subtotal - finalDiscount + (shippingPrice ?? 0);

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

  return (
    <div className="space-y-6">
      <div className="border border-[#272930]/25 p-6">
        <div className="flex items-center justify-between border-b border-[#272930]/15 pb-4">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.25em] text-black">
            Order Summary
          </h2>
          <Link
            href="/bag"
            className="text-[11px] uppercase tracking-[0.1em] text-black/50 underline transition hover:text-black"
          >
            Modify
          </Link>
        </div>

        <div className="mt-5 space-y-4">
          {items.map((item) => {
            const displayPrice = item.salePrice ?? item.price;
            return (
              <div key={item.id} className="flex items-start gap-4">
                <div className="relative h-[70px] w-[54px] flex-shrink-0 overflow-hidden border border-[#272930]/20 bg-[#F5F5F5]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="54px"
                    className="object-contain"
                  />
                  {item.quantity > 1 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#272930] text-[9px] font-bold text-[#FFD400]">
                      {item.quantity}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 items-start justify-between gap-2">
                  <div>
                    <p className="text-sm leading-snug text-black">{item.name}</p>
                    <p className="mt-1 font-mono text-[11px] text-black/50">
                      {item.sizeLabel ? `${item.sizeLabel} · ` : ''}Qty: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 font-mono">
                    {item.salePrice && (
                      <p className="text-[10px] text-black/40 line-through">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </p>
                    )}
                    <p className="text-sm font-bold text-black">
                      ৳{(displayPrice * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex gap-2 border-t border-[#272930]/15 pt-5">
          <div className="relative flex-1">
            <Tag size={12} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="Enter coupon code"
              className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent py-2.5 pl-8 pr-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#272930] placeholder:text-[#272930]/40 placeholder:normal-case focus:outline-none transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={handleApplyPromo}
            disabled={isApplying}
            className="border border-[#272930]/30 px-4 text-[11px] font-bold uppercase tracking-[0.15em] text-[#272930] transition hover:bg-[#272930] hover:text-[#FFD400] disabled:opacity-50"
          >
            {isApplying ? '...' : 'Apply'}
          </button>
        </div>
        {promoError && <p className="mt-1.5 text-[11px] text-[#B3261E]">{promoError}</p>}
        {appliedCoupon && (
          <p className="mt-1.5 text-[11px] text-[#2E6B34] font-bold uppercase tracking-[0.05em]">
            {appliedCoupon.code} applied — {appliedCoupon.type === 'Percentage' ? `${appliedCoupon.value}%` : `৳${appliedCoupon.value}`} off
          </p>
        )}

        <div className="mt-5 space-y-2.5 border-t border-[#272930]/15 pt-5 text-sm text-black font-mono">
          <div className="flex items-start justify-between gap-4">
            <span className="text-black/60 font-sans flex-shrink-0">Subtotal</span>
            <span className="text-right">৳{subtotal.toLocaleString()}</span>
          </div>
          {finalDiscount > 0 && (
            <div className="flex items-start justify-between gap-4">
              <span className="text-black/60 font-sans flex-shrink-0">Discount ({appliedCoupon?.code})</span>
              <span className="text-[#2E6B34] text-right">−৳{finalDiscount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex items-start justify-between gap-4">
            <span className="text-black/60 font-sans flex-shrink-0">
              Shipping {shippingLabel ? `(${shippingLabel})` : ''}
            </span>
            <span className="text-right">
               {loadingFee ? 'Calculating...' : shippingPrice !== null ? `৳${shippingPrice}` : '—'}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4 border-t border-[#272930]/20 pt-3">
            <span className="text-[11px] uppercase tracking-[0.1em] font-sans font-bold flex-shrink-0">Total</span>
            <span className="text-xl font-bold text-right">৳{total.toLocaleString()}</span>
          </div>
        </div>

        {shippingPrice !== null && (
          <div className="mt-4 flex items-center gap-2 border border-[#272930]/20 bg-[#F5F5F5] px-3 py-2.5">
            <Truck size={13} strokeWidth={1.75} className="flex-shrink-0 text-black/60" />
            <p className="text-[11px] text-black/70">
             {shippingPrice !== null ? `Delivery to ${cityName} within ${cityName?.toLowerCase().includes('dhaka') ? '1–2' : '3–5'} business days` : ''}
            </p>
          </div>
        )}
      </div>

      <div className="border border-[#272930]/25 p-6">
        <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-black">
          Shipping Method
        </h2>
        <ShippingMethodSelector value={shippingMethod} onChange={onShippingMethodChange} />
      </div>

      <div className="border border-[#272930]/25 p-6">
        <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-black">
          Payment Method
        </h2>
        <PaymentMethodSelector value={paymentMethod} onChange={onPaymentMethodChange} />
      </div>

      <div className="border border-[#272930]/25 p-6">
        <label className="flex cursor-pointer items-start gap-3">
          <div className="relative mt-0.5 flex-shrink-0">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => onAgreeChange(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`flex h-4 w-4 items-center justify-center border transition ${
                agreedToTerms ? 'border-[#272930] bg-[#272930]' : 'border-[#272930]/40'
              }`}
            >
              {agreedToTerms && <CheckCircle size={10} strokeWidth={2.5} className="text-[#FFD400]" />}
            </div>
          </div>
          <p className="text-[12px] leading-relaxed text-black/70">
            I agree to the{' '}
            <Link href="/terms-of-service" className="text-black underline hover:text-[#B58900]">
              Terms & Conditions
            </Link>
            ,{' '}
            <Link href="/returns" className="text-black underline hover:text-[#B58900]">
              Refund Policy
            </Link>{' '}
            and{' '}
            <Link href="/privacy-policy" className="text-black underline hover:text-[#B58900]">
              Privacy Policy
            </Link>{' '}
            of MedBid Solutions.
          </p>
        </label>
      </div>
    </div>
  );
}