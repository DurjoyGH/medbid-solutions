// pages/account/orders/[orderId]/return.js
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';
import AccountLayout from '@/components/account/AccountLayout';
import LoadingState from '@/components/ui/LoadingState';

const RETURN_REASONS = [
  'Item damaged or defective',
  'Wrong item received',
  "Item doesn't match description",
  'No longer needed / changed my mind',
  'Size or fit issue',
  'Other',
];

// NOTE (FR-012): This page is fully built, but submission below is mocked
// — there is no return_requests collection / Order.returnRequest
// subdocument yet (Step 2 / Database), and no real API endpoint to create
// a case and route it to the admin review queue (Step 3 / Backend). Real
// implementation should follow the DB Design doc's return_requests table:
// order_id, reason, status (pending_review/approved/rejected/refunded/
// store_credit_issued), reviewed_by, created_at, resolved_at.
export default function RequestReturnPage() {
  const router = useRouter();
  const { orderId } = router.query;
  const { data: session, status } = useSession();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/login';
      return;
    }
    if (session && orderId) {
      axios.get(`/api/orders/${orderId}`).then((res) => {
        setOrder(res.data);
        setIsLoading(false);
      }).catch(() => {
        toast.error('Order not found.');
        setIsLoading(false);
      });
    }
  }, [session, status, orderId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) {
      toast.error('Please select a reason for your return.');
      return;
    }

    setIsSubmitting(true);
    // Simulated submission — see NOTE above; no endpoint exists to receive this yet.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSubmitting(false);
    setSubmitted(true);
    toast.success('Return request submitted.');
  };

  if (isLoading) {
    return <AccountLayout><LoadingState text="Loading order…" className="py-10" /></AccountLayout>;
  }

  if (!order) {
    return (
      <AccountLayout>
        <div className="border-2 border-dashed border-[#272930]/20 py-16 text-center">
          <p className="text-sm text-black/60">We couldn&apos;t find that order.</p>
          <Link href="/account/orders" className="mt-4 inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-black underline">
            Back to Orders
          </Link>
        </div>
      </AccountLayout>
    );
  }

  if (order.status !== 'Delivered') {
    return (
      <AccountLayout>
        <div className="border border-[#272930]/20 p-8 text-center">
          <p className="text-sm text-black/70">
            Returns can only be requested for orders that have been delivered. This order is currently marked as{' '}
            <strong>{order.status}</strong>.
          </p>
          <Link href="/account/orders" className="mt-6 inline-block bg-black px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black">
            Back to Orders
          </Link>
        </div>
      </AccountLayout>
    );
  }

  if (submitted) {
    return (
      <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <AccountLayout>
        <div className="flex flex-col items-center border border-[#272930]/20 p-10 text-center">
          <CheckCircle2 size={40} strokeWidth={1.5} className="text-black" />
          <h1 className="mt-5 font-['Archivo'] font-extrabold uppercase text-2xl text-black">
            Return Request Submitted
          </h1>
          <p className="mt-3 max-w-md text-sm text-black/60">
            Your request for order <span className="font-mono font-bold text-black">{order.orderId}</span> is now
            pending review. We&apos;ll notify you by email once an administrator has made a decision.
          </p>
          <Link href="/account/orders" className="mt-8 border border-[#272930]/20 px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-white">
            Back to Orders
          </Link>
        </div>
      </AccountLayout>
      </>
    );
  }

  return (
    <>
    <Head><meta name="robots" content="noindex, nofollow" /></Head>
    <AccountLayout>
      <div className="space-y-6">
        <div className="border-b border-[#272930]/20 pb-5">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
            Request a Return
          </h1>
          <p className="mt-1 text-sm text-black/60">
            Order <span className="font-mono font-bold text-black">{order.orderId}</span> — delivered on{' '}
            {new Date(order.updatedAt || order.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="border border-[#272930]/25 p-6 md:p-8">
          <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930]/60">Items in this order</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center justify-between border-b border-[#272930]/10 pb-3 text-sm">
                <span className="text-[#272930]">{item.name} {item.size ? `(${item.size})` : ''} × {item.quantity}</span>
                <span className="font-mono text-[#272930]/70">৳{((item.salePrice ?? item.price) * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="border border-[#272930]/25 p-6 md:p-8 space-y-6">
          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930]/70">
              Reason for Return <span className="text-[#B3261E]">*</span>
            </label>
            <div className="space-y-2.5">
              {RETURN_REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex cursor-pointer items-center gap-3 border p-3.5 transition ${
                    reason === r ? 'border-[#272930] bg-[#F5F5F5]' : 'border-[#272930]/20 hover:border-[#272930]/40'
                  }`}
                >
                  <div className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border ${reason === r ? 'border-[#272930]' : 'border-[#272930]/30'}`}>
                    {reason === r && <div className="h-2 w-2 rounded-full bg-[#272930]" />}
                  </div>
                  <span className="text-sm text-[#272930]">{r}</span>
                  <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="sr-only" />
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930]/70">
              Additional Details <span className="text-[#272930]/40 normal-case">(optional)</span>
            </label>
            <textarea
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Tell us more about the issue..."
              className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none resize-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#272930] px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930] disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Return Request'}
          </button>
        </form>
      </div>
    </AccountLayout>
    </>
  );
}
