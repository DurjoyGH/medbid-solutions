// pages/track-order.js
import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Search, PackageCheck, UserCheck, HelpCircle } from 'lucide-react';
import axios from 'axios';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import OrderTrackingTimeline from '@/components/account/OrderTrackingTimeline';
import { TrackResultSkeleton } from '@/components/ui/Skeleton';
import { BD_PHONE_PATTERN } from '@/constants/checkout';

export default function TrackOrderPublicPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const autoTrackedRef = useRef(false);

  const performTrack = async (targetOrderId, targetPhone) => {
    const cleanId = (targetOrderId || '').trim();
    const cleanPhone = (targetPhone || '').trim();

    if (!cleanId) {
      setError('Please enter your order number.');
      return;
    }

    if (!BD_PHONE_PATTERN.test(cleanPhone.replace(/[-\s]/g, ''))) {
      setError('Please enter the phone number used at checkout (e.g. 01XXXXXXXXX).');
      return;
    }

    setError('');
    setIsSearching(true);
    setOrder(null);

    try {
      const res = await axios.post('/api/orders/track', {
        orderId: cleanId,
        phone: cleanPhone,
      });
      setOrder(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'No order found matching those details. Please check your order ID and phone number.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performTrack(orderId, phone);
  };

  // Prefill from the link (?id=ORD-2). Tracking starts by itself only when the
  // phone number is also known: from the link, or handed over by checkout.
  useEffect(() => {
    if (!router.isReady || autoTrackedRef.current) return;

    const qId = router.query.id || router.query.orderId;
    if (!qId || typeof qId !== 'string') return;
    autoTrackedRef.current = true;
    setOrderId(qId);

    const knownPhone = typeof router.query.phone === 'string' ? router.query.phone : window.sessionStorage.getItem(`trackPhone:${qId}`);
    if (knownPhone) {
      setPhone(knownPhone);
      performTrack(qId, knownPhone);
    }
  }, [router.isReady, router.query]);

  return (
    <>
      <Head>
        <title>Track Your Order | MedBid Solutions</title>
        <meta
          name="description"
          content="Track your MedBid Solutions order status, delivery progress, and view your complete order summary."
        />
      </Head>
      <Layout>
        <ContentHero label="Track Your Order" title="Track Your Order" intro="Check real-time order status, status change timestamps, and complete item summary.">
          {session?.user && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] text-ink/70 ring-1 ring-ink/10">
              <UserCheck size={15} aria-hidden="true" className="text-success" />
              Signed in as <strong className="text-ink">{session.user.name || session.user.email}</strong>
            </p>
          )}
        </ContentHero>

        <div className="container-page pb-20 pt-10">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSubmit} noValidate className="card p-5 sm:p-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="track-id" className="field-label">
                    Order Number <span className="text-danger" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="track-id"
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="e.g. ORD-1 or ORD-2026-0041"
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={error ? 'true' : undefined}
                    className="field font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="track-phone" className="field-label">
                    Phone Number <span className="text-danger" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="track-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 01XXXXXXXXX"
                    required
                    className="field tabular"
                  />
                </div>
              </div>
              <button type="submit" disabled={isSearching} aria-busy={isSearching || undefined} className="btn btn-primary btn-lg btn-block mt-5">
                <Search size={17} aria-hidden="true" />
                {isSearching ? 'Searching Order…' : 'Track My Order'}
              </button>
              {error && (
                <p role="alert" className="mt-4 rounded-lg bg-danger/[0.06] px-4 py-3 text-sm font-medium text-danger ring-1 ring-inset ring-danger/25">
                  {error}
                </p>
              )}
            </form>

            {isSearching && (
              <div className="mt-8">
                <TrackResultSkeleton />
              </div>
            )}

            {order && (
              <div className="mt-8 animate-fade-in">
                <OrderTrackingTimeline order={order} />
              </div>
            )}

            <p className="mt-10 border-t border-ink/10 pt-6 text-center text-sm text-ink/60">
              {!session?.user ? (
                <>
                  Have an account?{' '}
                  <Link href="/auth/login" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                    Sign in
                  </Link>{' '}
                  to access all your previous orders and saved addresses.
                </>
              ) : (
                <>
                  Want to view all your past purchases?{' '}
                  <Link href="/account/orders" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                    Go to Order History
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </Layout>
    </>
  );
}

