// pages/account/orders/[orderId]/return.js
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { CheckCircle2, PackageX, Info } from 'lucide-react';
import AccountLayout from '@/components/account/AccountLayout';
import EmptyState from '@/components/ui/EmptyState';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import { AccountSkeletonContent } from '@/components/account/AccountSkeletons';
import { formatDate, formatPrice } from '@/utils/format';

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
    return (
      <AccountLayout>
        <AccountSkeletonContent variant="form" label="Loading order…" />
      </AccountLayout>
    );
  }

  if (!order) {
    return (
      <AccountLayout>
        <EmptyState icon={PackageX} title="We couldn't find that order." description="Check the order link, or open it from your order history." action={{ label: 'Back to Orders', href: '/account/orders' }} />
      </AccountLayout>
    );
  }

  if (order.status !== 'Delivered') {
    return (
      <AccountLayout>
        <EmptyState
          icon={Info}
          title="Returns open after delivery"
          description={`Returns can only be requested for orders that have been delivered. This order is currently marked as ${order.status}.`}
          action={{ label: 'Back to Orders', href: '/account/orders' }}
        />
      </AccountLayout>
    );
  }

  if (submitted) {
    return (
      <>
        <Head>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <AccountLayout>
          <div className="card flex flex-col items-center p-8 text-center sm:p-12" role="status">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 size={28} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h1 className="heading-display mt-5 text-2xl sm:text-3xl">Return Request Submitted</h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/65">
              Your request for order <span className="font-mono font-bold text-ink">{order.orderId}</span> is now pending review. We&apos;ll notify you by email once an administrator has made a decision.
            </p>
            <Link href="/account/orders" className="btn btn-outline mt-7">
              Back to Orders
            </Link>
          </div>
        </AccountLayout>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Request a Return | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader
          title="Request a Return"
          description={
            <>
              Order <span className="font-mono font-bold text-ink">{order.orderId}</span> — delivered on {formatDate(order.updatedAt || order.createdAt)}
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form onSubmit={handleSubmit} className="card space-y-6 p-5 sm:p-7 lg:order-1">
            <fieldset>
              <legend className="field-label">
                Reason for Return <span className="text-danger" aria-hidden="true">*</span>
              </legend>
              <div className="space-y-2">
                {RETURN_REASONS.map((r) => (
                  <label
                    key={r}
                    className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 transition-colors ${reason === r ? 'border-ink bg-mist' : 'border-ink/15 hover:border-ink/40'}`}
                  >
                    <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="h-4 w-4 shrink-0" />
                    <span className="text-sm text-ink">{r}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="return-details" className="field-label">
                Additional Details <span className="font-normal text-ink/45">(optional)</span>
              </label>
              <textarea id="return-details" rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Tell us more about the issue…" className="field" />
            </div>

            <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined} className="btn btn-primary btn-lg">
              {isSubmitting ? 'Submitting…' : 'Submit Return Request'}
            </button>
          </form>

          <aside className="card h-fit p-5 lg:order-2">
            <h2 className="mb-3 text-sm font-semibold text-ink/60">Items in this order</h2>
            <ul className="divide-y divide-ink/10">
              {order.items.map((item) => (
                <li key={item._id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <span className="text-ink">
                    {item.name} {item.size ? `(${item.size})` : ''} × {item.quantity}
                  </span>
                  <span className="price shrink-0 text-ink/70">{formatPrice((item.salePrice ?? item.price) * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </AccountLayout>
    </>
  );
}
