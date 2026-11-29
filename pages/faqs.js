// pages/faqs.js
import { jsonLdString } from '@/utils/jsonLd';
import Head from 'next/head';
import { useState } from 'react';
import { Plus, Minus, MessageCircle } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import CtaBand from '@/components/content/CtaBand';
import { getSettings } from '@/lib/settings/server';
import { deliveryTimes } from '@/lib/orders/delivery';

const buildFaqGroups = (shipping) => [
  {
    group: 'Orders & Checkout',
    items: [
      {
        q: 'How do I place an order on MedBid Solutions?',
        a: 'Browse the catalog, add items to your bag, then proceed to checkout. You can check out as a guest or sign in to save your address and track orders from your account dashboard.',
      },
      {
        q: 'Can I modify or cancel my order after placing it?',
        a: 'You can cancel an order within 12 hours of placing it, as long as it has not been dispatched. To cancel, go to Account → Orders and click "Cancel Order". After 12 hours, cancellations are no longer possible — please initiate a return instead once the order is delivered.',
      },
      {
        q: 'Do I need an account to shop?',
        a: 'No. You can check out as a guest using just your name, phone number, and delivery address. Creating an account lets you track orders, save addresses, and manage returns more easily.',
      },
    ],
  },
  {
    group: 'Payments',
    items: [
      {
        q: 'What payment methods does MedBid Solutions accept?',
        a: 'We accept Cash on Delivery (COD), bKash, Nagad, Rocket, credit/debit card via SSLCommerz, and bank transfer. The available methods are shown at checkout based on your location.',
      },
      {
        q: 'Is it safe to pay online on MedBid Solutions?',
        a: 'Yes. All online transactions are processed over an encrypted HTTPS connection. Payment details are never stored in plain text on our servers. Card and wallet payments go through SSLCommerz, a PCI-DSS compliant gateway.',
      },
      {
        q: 'Will I get an invoice for my order?',
        a: 'Yes. A digital invoice is available in Account → Orders once your order is confirmed. You can download or print it at any time.',
      },
    ],
  },
  {
    group: 'Shipping & Delivery',
    items: [
      {
        q: 'How long does delivery take?',
        a: `${deliveryTimes(shipping)} The charge and time for your address are shown at checkout before you confirm.`,
      },
      {
        q: 'Can I track my order without an account?',
        a: 'Yes. Visit the Track Your Order page, enter your order number and the phone number used at checkout — no login required. This works for both guest and registered orders.',
      },
      {
        q: 'Do you deliver to all districts in Bangladesh?',
        a: 'Yes. We deliver to all 64 districts via our courier partner network. In select areas within Dhaka, our own-fleet delivery is available for faster turnaround.',
      },
    ],
  },
  {
    group: 'Returns & Refunds',
    items: [
      {
        q: 'What is the return policy?',
        a: 'You have 7 days from the delivery date to request a return, provided the item is unused and in its original packaging. Go to Account → Orders, select the delivered order, and click "Request Return".',
      },
      {
        q: 'How long do refunds take?',
        a: 'Once your return is approved, digital payment refunds (bKash, Nagad, card) are processed within 5–7 business days back to your original method. Cash on Delivery refunds are issued via bank transfer or mobile wallet and may take up to 10 business days.',
      },
    ],
  },
];

const buildJsonLd = (faqGroups) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqGroups.flatMap((g) =>
    g.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    }))
  ),
});

// Read on each visit, so a change in admin Settings shows at once.
export async function getServerSideProps() {
  const { ordersShipping } = await getSettings();
  return { props: { shipping: JSON.parse(JSON.stringify(ordersShipping)) } };
}

export default function FaqsPage({ shipping }) {
  const faqGroups = buildFaqGroups(shipping);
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
        <ContentHero label="FAQs" title="Frequently Asked Questions" intro="Answers to the questions we hear most. If you can't find what you're looking for, our support team is one message away." />
        <div className="container-page py-14 sm:py-20">
          <div className="space-y-12">
            {faqGroups.map((group) => (
              <section key={group.group} aria-labelledby={`faq-${group.group}`}>
                <h2 id={`faq-${group.group}`} className="font-display text-xl font-extrabold tracking-tight text-ink">
                  {group.group}
                </h2>
                <div className="card mt-4 divide-y divide-ink/10">
                  {group.items.map((item, idx) => {
                    const key = `${group.group}-${idx}`;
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
                            {item.q}
                            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${isOpen ? 'bg-signal' : 'bg-mist'}`} aria-hidden="true">
                              {isOpen ? <Minus size={15} strokeWidth={2.5} /> : <Plus size={15} strokeWidth={2.5} />}
                            </span>
                          </button>
                        </h3>
                        <div id={`${key}-panel`} className={`grid transition-[grid-template-rows] duration-200 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                          <div className="overflow-hidden">
                            <p className="px-5 pb-5 pr-12 text-[15px] leading-relaxed text-ink/70">{item.a}</p>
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
        <CtaBand icon={MessageCircle} title="Still have questions?" body="Our support team responds to every inquiry — no bots, no scripts." href="/contact" label="Contact Us" />
      </Layout>
    </>
  );
}