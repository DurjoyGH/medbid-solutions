// pages/faqs.js
import { jsonLdString } from '@/utils/jsonLd';
import Head from 'next/head';
import { useState } from 'react';
import { Plus, Minus, MessageCircle } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import CtaBand from '@/components/content/CtaBand';
import { getPublicPage } from '@/lib/content/server';

const buildJsonLd = (faqGroups) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqGroups.flatMap((g) =>
    g.items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    }))
  ),
});

// The questions are edited in Admin > Policies & FAQs. Read on each visit, so a
// change shows at once.
export async function getServerSideProps() {
  return { props: await getPublicPage('faqs') };
}

export default function FaqsPage({ content }) {
  const { hero, groups: faqGroups, cta } = content;
  const [openKey, setOpenKey] = useState(null);
  const toggle = (key) => setOpenKey(openKey === key ? null : key);

  return (
    <>
      <Head>
        <title>FAQs | MedBid Solutions</title>
        <meta name="description" content="Answers to common questions about MedBid Solutions orders, payments, shipping, returns, and more." />
        <link rel="canonical" href="https://medbidsolutions.com/faqs" />
        <meta property="og:title" content="FAQs | MedBid Solutions" />
        <meta property="og:description" content="Frequently asked questions about MedBid Solutions." />
        <meta property="og:url" content="https://medbidsolutions.com/faqs" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(buildJsonLd(faqGroups)) }} />
      </Head>

      <Layout>
        <ContentHero label="FAQs" title={hero.title} intro={hero.intro} />
        <div className="container-page py-14 sm:py-20">
          <div className="space-y-12">
            {faqGroups.map((group) => (
              <section key={group.name} aria-labelledby={`faq-${group.name}`}>
                <h2 id={`faq-${group.name}`} className="font-display text-xl font-extrabold tracking-tight text-ink">
                  {group.name}
                </h2>
                <div className="card mt-4 divide-y divide-ink/10">
                  {group.items.map((item, idx) => {
                    const key = `${group.name}-${idx}`;
                    const isOpen = openKey === key;
                    return (
                      <div key={key}>
                        <h3>
                          <button
                            type="button"
                            onClick={() => toggle(key)}
                            aria-expanded={isOpen}
                            aria-controls={`${key}-panel`}
                            className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-ink transition-colors hover:bg-mist/60"
                          >
                            {item.question}
                            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${isOpen ? 'bg-signal' : 'bg-mist'}`} aria-hidden="true">
                              {isOpen ? <Minus size={15} strokeWidth={2.5} /> : <Plus size={15} strokeWidth={2.5} />}
                            </span>
                          </button>
                        </h3>
                        <div id={`${key}-panel`} className={`grid transition-[grid-template-rows] duration-200 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                          <div className="overflow-hidden">
                            <p className="px-5 pb-5 pr-12 text-[15px] leading-relaxed text-ink/70">{item.answer}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
        <CtaBand icon={MessageCircle} title={cta.title} body={cta.body} href="/contact" label={cta.label} />
      </Layout>
    </>
  );
}