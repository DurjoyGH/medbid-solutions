// pages/track-order.js
import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Search, PackageCheck, UserCheck, HelpCircle } from 'lucide-react';
import axios from 'axios';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import OrderTrackingTimeline from '@/components/account/OrderTrackingTimeline';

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

    if (!session?.user && !cleanPhone) {
      setError('Please enter both your order number and phone number.');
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

  // Auto-fill and track from query parameters (e.g. ?id=ORD-2 or ?orderId=ORD-2)
  useEffect(() => {
    if (!router.isReady || autoTrackedRef.current) return;

    const qId = router.query.id || router.query.orderId;
    const qPhone = router.query.phone;

    if (qId && typeof qId === 'string') {
      autoTrackedRef.current = true;
      setOrderId(qId);
      if (qPhone && typeof qPhone === 'string') {
        setPhone(qPhone);
        performTrack(qId, qPhone);
      } else {
        performTrack(qId, phone);
      }
    }
  }, [router.isReady, router.query, session]);

  return (
    <>
      <Head>
        <title>Track Your Order | MedBid Solutions</title>
        <meta
          name="description"
          content="Track your MedBid Solutions order status, delivery progress, and view your complete order summary."
        />
      </Head>
      <div className="min-h-screen bg-white font-['Inter'] text-black">
        <AnnouncementBar />
        <Navbar />

        <main className="px-4 sm:px-6 pt-32 pb-24 lg:px-8">
          <div className="mx-auto max-w-3xl">
            {/* Header Banner */}
            <div className="border-b border-[#272930]/20 pb-6 text-center">
              <span className="inline-block bg-[#FFD400] text-[#272930] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest border border-[#272930]/30 mb-3">
                Live Shipment Tracking
              </span>
              <h1 className="font-['Archivo'] font-extrabold uppercase text-3xl sm:text-4xl text-black">
                Track Your Order
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-black/60 max-w-xl mx-auto">
                Check real-time order status, status change timestamps, and complete item summary.
              </p>

              {session?.user && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-xs text-black/70 font-mono">
                  <UserCheck size={14} className="text-emerald-600" />
                  <span>
                    Signed in as <strong>{session.user.name || session.user.email}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Tracking Search Form */}
            <div className="mt-8 border border-[#272930]/25 bg-white p-6 sm:p-8 shadow-[4px_4px_0px_0px_#272930]">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black">
                      Order Number <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      placeholder="e.g. ORD-1 or ORD-2026-0041"
                      className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none font-mono transition-colors"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black">
                      Phone Number {session?.user ? '(Optional)' : <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={
                        session?.user
                          ? 'Phone (optional for your orders)'
                          : 'e.g. 01*********'
                      }
                      className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none font-mono transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSearching}
                  className="mt-2 flex w-full items-center justify-center gap-2 bg-[#272930] py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930] disabled:opacity-50 border border-[#272930] active:translate-y-0.5"
                >
                  <Search size={16} strokeWidth={2.2} />
                  {isSearching ? 'Searching Order...' : 'Track My Order'}
                </button>
              </form>

              {error && (
                <div className="mt-5 border-2 border-rose-500 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-900 font-medium">
                  {error}
                </div>
              )}
            </div>

            {/* Tracking Result View */}
            {order && (
              <div className="mt-8 animate-fadeIn">
                <OrderTrackingTimeline order={order} />
              </div>
            )}

            {/* Bottom Help & Links */}
            <div className="mt-10 border-t border-black/10 pt-6 text-center text-xs text-black/60">
              {!session?.user ? (
                <p>
                  Have an account?{' '}
                  <Link href="/auth/login" className="font-bold text-black underline hover:text-[#B58900]">
                    Sign in
                  </Link>{' '}
                  to access all your previous orders and saved addresses.
                </p>
              ) : (
                <p>
                  Want to view all your past purchases?{' '}
                  <Link href="/account/orders" className="font-bold text-black underline hover:text-[#B58900]">
                    Go to Order History
                  </Link>
                </p>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

