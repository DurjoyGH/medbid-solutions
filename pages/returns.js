// pages/returns.js
import Head from 'next/head';
import { RefreshCcw, Check, X } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import HighlightStrip from '@/components/content/HighlightStrip';
import CtaBand from '@/components/content/CtaBand';
import { getPublicPage } from '@/lib/content/server';
import { withIcons } from '@/components/content/icons';

// The words are edited in Admin > Policies & FAQs.
export async function getServerSideProps() {
  return { props: await getPublicPage('returns') };
}

export default function ReturnsPage({ content, updated }) {
  const { hero, highlights, eligible, notEligible, steps, refunds, cta } = content;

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
        <ContentHero label="Returns & Refunds" title={hero.title} updated={updated} intro={hero.intro} />
        <HighlightStrip items={withIcons(highlights)} />

        <div className="container-page py-14 sm:py-20">
          <div className="space-y-16">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <section aria-labelledby="eligible-h" className="card p-6">
                <h2 id="eligible-h" className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success/10 text-success" aria-hidden="true">
                    <Check size={15} strokeWidth={3} />
                  </span>
                  {eligible.title}
                </h2>
                <ul className="space-y-3">
                  {eligible.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[15px] text-ink/75">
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
                  {notEligible.title}
                </h2>
                <ul className="space-y-3">
                  {notEligible.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[15px] text-ink/70">
                      <X size={17} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-ink/40" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section aria-labelledby="steps-h">
              <h2 id="steps-h" className="heading-section">{steps.title}</h2>
              <ol className="mt-8 grid gap-4 sm:grid-cols-2">
                {steps.items.map((step, i) => (
                  <li key={i} className="card flex gap-4 p-5">
                    <span className="tabular flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-extrabold text-signal">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-ink">{step.heading}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink/65">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="timelines-h">
              <h2 id="timelines-h" className="heading-section">{refunds.title}</h2>
              <dl className="card mt-6 divide-y divide-ink/10">
                {refunds.rows.map((row, i) => (
                  <div key={i} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <dt className="text-[15px] font-semibold text-ink">{row.method}</dt>
                    <dd className="text-sm text-ink/65">{row.timeline}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        <CtaBand icon={RefreshCcw} title={cta.title} href="/account/orders" label={cta.label} />
      </Layout>
    </>
  );
}