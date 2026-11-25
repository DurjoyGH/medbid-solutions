// pages/returns.js
import Head from 'next/head';
import { RefreshCcw, CheckCircle, XCircle, Clock, Check, X } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import HighlightStrip from '@/components/content/HighlightStrip';
import CtaBand from '@/components/content/CtaBand';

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
        <title>Returns & Refunds | MedBid Solutions</title>
        <meta name="description" content="MedBid Solutions returns and refund policy — 7-day returns, how to request a return, and how refunds are processed." />
        <link rel="canonical" href="https://medbidsolutions.com/returns" />
        <meta property="og:title" content="Returns & Refunds | MedBid Solutions" />
        <meta property="og:description" content="Returns and refund policy for MedBid Solutions." />
        <meta property="og:url" content="https://medbidsolutions.com/returns" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <ContentHero label="Returns & Refunds" title="Returns & Refunds" updated="August 2026" intro="7-day returns, simple online requests and clear refund timelines." />
        <HighlightStrip items={highlights} />

        <div className="container-page py-14 sm:py-20">
          <div className="mx-auto max-w-4xl space-y-16">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <section aria-labelledby="eligible-h" className="card p-6">
                <h2 id="eligible-h" className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success/10 text-success" aria-hidden="true">
                    <Check size={15} strokeWidth={3} />
                  </span>
                  Eligible for Return
                </h2>
                <ul className="space-y-3">
                  {eligible.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[15px] text-ink/75">
                      <Check size={17} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="not-eligible-h" className="panel-muted p-6">
                <h2 id="not-eligible-h" className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-danger/10 text-danger" aria-hidden="true">
                    <X size={15} strokeWidth={3} />
                  </span>
                  Not Eligible
                </h2>
                <ul className="space-y-3">
                  {notEligible.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[15px] text-ink/70">
                      <X size={17} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-ink/40" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section aria-labelledby="steps-h">
              <h2 id="steps-h" className="heading-section">How to Request a Return</h2>
              <ol className="mt-8 grid gap-4 sm:grid-cols-2">
                {steps.map((step) => (
                  <li key={step.n} className="card flex gap-4 p-5">
                    <span className="tabular flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-extrabold text-signal">{step.n}</span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-ink">{step.heading}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink/65">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="timelines-h">
              <h2 id="timelines-h" className="heading-section">Refund Timelines</h2>
              <dl className="card mt-6 divide-y divide-ink/10">
                {[
                  { method: 'bKash / Nagad / Rocket', timeline: '5–7 business days to original wallet' },
                  { method: 'Credit / Debit Card (SSLCommerz)', timeline: '7–10 business days to card issuer' },
                  { method: 'Cash on Delivery', timeline: '5–10 business days via mobile wallet or bank transfer' },
                ].map((row) => (
                  <div key={row.method} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <dt className="text-[15px] font-semibold text-ink">{row.method}</dt>
                    <dd className="text-sm text-ink/65">{row.timeline}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        <CtaBand icon={RefreshCcw} title="Ready to start a return?" href="/account/orders" label="Go to My Orders" />
      </Layout>
    </>
  );
}