// pages/track-order.js
import Head from 'next/head';
import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import axios from 'axios';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import OrderTrackingTimeline from '@/components/account/OrderTrackingTimeline';

// NOTE (FR-011): Public guest order tracking — no login required, per
// "Guest (via order number and phone lookup)". Calls the public
// /api/orders/track endpoint.
export default function TrackOrderPublicPage() {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    if (!orderId.trim() || !phone.trim()) {
      setError('Please enter both your order number and phone number.');
      return;
    }

    setIsSearching(true);
    try {
      const res = await axios.post('/api/orders/track', { orderId, phone });
      setOrder(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'No order found. Please check your details and try again.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <>
    <Head>
      <title>Track Your Order | NovaMart</title>
      <meta name="description" content="Track your NovaMart order using your order number and phone number." />
    </Head>
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />
      <Navbar />

      <main className="px-6 pt-32 pb-20 lg:px-10">
        <div className="mx-auto max-w-xl">
          <div className="border-b-2 border-black pb-6 text-center">
            <h1 className="font-['Archivo'] font-extrabold uppercase text-3xl text-black md:text-4xl">
              Track Your Order
            </h1>
            <p className="mt-3 text-sm text-black/60">
              Enter your order number and the phone number used at checkout. No account needed.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Order Number (e.g. ORD-2026-0041)"
              className="w-full border-2 border-black bg-transparent px-4 py-3.5 text-sm text-black placeholder:text-black/40 focus:outline-none font-mono"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number used at checkout"
              className="w-full border-2 border-black bg-transparent px-4 py-3.5 text-sm text-black placeholder:text-black/40 focus:outline-none font-mono"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="flex w-full items-center justify-center gap-2 bg-black py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black disabled:opacity-50"
            >
              <Search size={14} strokeWidth={1.75} />
              {isSearching ? 'Searching...' : 'Track Order'}
            </button>
          </form>

          {error && <p className="mt-4 text-center text-[12px] text-[#B3261E]">{error}</p>}

          {order && (
            <div className="mt-8">
              <OrderTrackingTimeline order={order} />
            </div>
          )}

          <p className="mt-8 text-center text-[11px] text-black/50">
            Have an account?{' '}
            <Link href="/auth/login" className="font-bold text-black underline hover:text-[#B58900]">
              Sign in
            </Link>{' '}
            to see your full order history.
          </p>
        </div>
      </main>

      <Footer />
    </div>
    </>
  );
}
