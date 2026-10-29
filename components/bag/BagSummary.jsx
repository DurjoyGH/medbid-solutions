// components/bag/BagSummary.jsx
import Link from 'next/link';

export default function BagSummary({ items }) {
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.salePrice ?? item.price) * item.quantity;
  }, 0);

  const total = subtotal;

  return (
    <div className="border border-[#272930]/25 p-6 lg:p-8">
      <h2 className="font-['Archivo'] font-extrabold uppercase text-xl text-black">
        Order Summary
      </h2>

      <div className="mt-6 space-y-3 border-t border-[#272930]/15 pt-6 text-sm text-black font-mono">
        <div className="flex items-center justify-between">
          <span className="text-black/60 font-sans">Subtotal</span>
          <span>৳{subtotal.toLocaleString()}</span>
        </div>

        <div className="flex items-start justify-between gap-4 text-[11px] uppercase tracking-[0.1em] text-black/50 font-sans">
          <span className="flex-shrink-0">Shipping</span>
          <span className="text-right">Calculated at checkout</span>
        </div>

        <div className="flex items-start justify-between gap-4 text-[11px] uppercase tracking-[0.1em] text-black/50 font-sans">
          <span className="flex-shrink-0">Have a coupon?</span>
          <span className="text-right">Apply at checkout</span>
        </div>

        <div className="flex items-center justify-between border-t border-[#272930]/20 pt-4 text-base font-bold">
          <span className="uppercase tracking-[0.1em] text-[11px] font-sans">Total</span>
          <span className="text-xl">৳{total.toLocaleString()}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Link
          href="/checkout"
          className="block w-full bg-[#272930] py-3.5 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930]"
        >
          Proceed to Checkout
        </Link>
        <Link
          href="/shop"
          className="block w-full border border-[#272930]/30 py-3.5 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930] transition hover:bg-[#272930] hover:text-white hover:border-[#272930]"
        >
          Continue Shopping
        </Link>
      </div>

      <p className="mt-5 text-center text-[10px] uppercase tracking-[0.1em] text-black/40">
        Secure checkout · Multiple payment options · Cash on Delivery available
      </p>
    </div>
  );
}