// pages/returns.js
import Head from 'next/head';
import Link from 'next/link';
import { RefreshCcw, CheckCircle, XCircle, Clock, Check } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

const highlights = [
  { icon: Clock,       title: '7-Day Window',       body: 'You have 7 days from your delivery date to request a return.' },
  { icon: RefreshCcw,  title: 'Easy Online Request', body: 'Start a return from Account → Orders — no email or phone call needed.' },
  { icon: CheckCircle, title: 'Digital Refunds',     body: 'Refunds for online payments are returned to your original method in 5–7 days.' },
  { icon: XCircle,     title: 'COD Refunds',         body: 'Cash on Delivery orders are refunded via mobile wallet or bank transfer.' },
];

const eligible = [
  'Item is unused and in original condition',
  'Original packaging, tags, and accessories are included',
  'Return is requested within 7 days of the delivery date',
  'Item is not excluded from the returns policy (see below)',
];

const notEligible = [
  'Items marked as "Final Sale" or "Non-Returnable" on the product page',
  'Perishable goods, personal hygiene products, or opened beauty items',
  'Items damaged due to misuse, improper installation, or normal wear',
  'Software, digital downloads, or items with a broken seal',
];

const steps = [
  { n: '01', heading: 'Go to Order History', body: 'Log in to your account and navigate to Account → Orders. Find the relevant delivered order.' },
  { n: '02', heading: 'Click "Request Return"', body: 'Select the item(s) you want to return and choose the reason for the return from the list provided.' },
  { n: '03', heading: 'Pack the Item', body: 'Pack the item securely in its original packaging. Our team will contact you with pickup or drop-off instructions within 1–2 business days.' },
  { n: '04', heading: 'Await Review', body: 'Once we receive the item, our team reviews the return within 2–3 business days and either approves or notifies you of any issues.' },
];

export default function ReturnsPage() {
  return (
    <>
      <Head>
        <title>Returns & Refunds | NovaMart</title>
        <meta name="description" content="NovaMart returns and refund policy — 7-day returns, how to request a return, and how refunds are processed." />
        <link rel="canonical" href="https://novamart.com/returns" />
        <meta property="og:title" content="Returns & Refunds | NovaMart" />
        <meta property="og:description" content="Returns and refund policy for NovaMart." />
        <meta property="og:url" content="https://novamart.com/returns" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Returns Policy</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Returns &amp; Refunds
            </h1>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-black/40">Last Updated: August 2026</p>
          </div>
        </div>

        {/* ── Highlight cards ── */}
        <div className="border-b-2 border-black bg-[#FFD400]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4">
            {highlights.map(({ icon: Icon, title, body }, i) => (
              <div key={title} className={`p-6 ${i < highlights.length - 1 ? 'border-r-2 border-black' : ''}`}>
                <Icon size={20} strokeWidth={1.75} className="mb-3 text-black" />
                <p className="font-['Archivo'] font-extrabold text-sm uppercase tracking-wide text-black">{title}</p>
                <p className="mt-1 text-[11px] text-black/65 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white px-6 py-16 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl space-y-12">

            {/* ── Eligible / Not Eligible ── */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="border-2 border-black p-6">
                <h2 className="mb-4 font-['Archivo'] font-extrabold uppercase text-sm text-black">✓ Eligible for Return</h2>
                <ul className="space-y-3">
                  {eligible.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-black/65">
                      <Check size={20} strokeWidth={2.5} className="mt-[2px] flex-shrink-0 text-[#FFD400]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-2 border-black/15 p-6 bg-black/[0.02]">
                <h2 className="mb-4 font-['Archivo'] font-extrabold uppercase text-sm text-black">✗ Not Eligible</h2>
                <ul className="space-y-3">
                  {notEligible.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-black/65">
                      <Check size={20} strokeWidth={2.5} className="mt-[2px] flex-shrink-0 text-black/50" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ── Steps ── */}
            <div>
              <h2 className="mb-8 border-b border-black/30 pb-4 font-['Archivo'] font-extrabold uppercase text-xl text-black">How to Request a Return</h2>
              <div className="space-y-8">
                {steps.map((step) => (
                  <div key={step.n} className="flex gap-5">
                    <span className="flex-shrink-0 font-['Archivo'] font-extrabold text-4xl text-[#FFD400] leading-none">{step.n}</span>
                    <div>
                      <h3 className="font-['Archivo'] font-bold text-sm text-black">{step.heading}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-black/65">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Refund timelines ── */}
            <div>
              <h2 className="mb-6 border-b border-black/30 pb-4 font-['Archivo'] font-extrabold uppercase text-xl text-black">Refund Timelines</h2>
              <div className="space-y-4">
                {[
                  { method: 'bKash / Nagad / Rocket',          timeline: '5–7 business days to original wallet' },
                  { method: 'Credit / Debit Card (SSLCommerz)', timeline: '7–10 business days to card issuer' },
                  { method: 'Cash on Delivery',                 timeline: '5–10 business days via mobile wallet or bank transfer' },
                ].map((row) => (
                  <div key={row.method} className="flex items-center justify-between border-b border-black/10 pb-4">
                    <span className="text-sm font-bold text-black">{row.method}</span>
                    <span className="text-sm text-black/60">{row.timeline}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── CTA ── */}
        <div className="border-b-2 border-black bg-[#FFD400] px-6 py-10 lg:px-10">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 sm:flex-row">
            <p className="flex-1 font-['Archivo'] font-bold uppercase text-black text-lg">Ready to start a return?</p>
            <Link
              href="/account/orders"
              className="border-2 border-black bg-black px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] transition hover:bg-white hover:text-black whitespace-nowrap"
            >
              Go to My Orders
            </Link>
          </div>
        </div>

        <ReadIntoSection />
      </Layout>
    </>
  );
}