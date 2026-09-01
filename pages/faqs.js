// pages/faqs.js
import Head from 'next/head';
import { useState } from 'react';
import { Plus, Minus, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

const faqGroups = [
  {
    group: 'Orders & Checkout',
    items: [
      {
        q: 'How do I place an order on NovaMart?',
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
        q: 'What payment methods does NovaMart accept?',
        a: 'We accept Cash on Delivery (COD), bKash, Nagad, Rocket, credit/debit card via SSLCommerz, and bank transfer. The available methods are shown at checkout based on your location.',
      },
      {
        q: 'Is it safe to pay online on NovaMart?',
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
        a: 'Inside Dhaka: typically 1–2 business days. Outside Dhaka: 3–5 business days via courier partner. Delivery timelines are always shown on the product page and at checkout before you confirm.',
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

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqGroups.flatMap((g) =>
    g.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    }))
  ),
};

export default function FaqsPage() {
  const [openKey, setOpenKey] = useState(null);
  const toggle = (key) => setOpenKey(openKey === key ? null : key);

  return (
    <>
      <Head>
        <title>FAQs | NovaMart</title>
        <meta name="description" content="Answers to common questions about NovaMart orders, payments, shipping, returns, and more." />
        <link rel="canonical" href="https://novamart.com/faqs" />
        <meta property="og:title" content="FAQs | NovaMart" />
        <meta property="og:description" content="Frequently asked questions about NovaMart." />
        <meta property="og:url" content="https://novamart.com/faqs" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Help Centre</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Frequently Asked Questions
            </h1>
          </div>
        </div>

        {/* ── Intro notice ── */}
        <div className="border-b-2 border-black bg-[#FFD400] px-6 py-5 lg:px-10">
          <p className="mx-auto max-w-3xl text-sm leading-relaxed text-black/75 text-center">
            Answers to the questions we hear most. If you can't find what you're looking for, our support team is one message away.
          </p>
        </div>

        {/* ── FAQ groups ── */}
        <div className="bg-white px-6 py-16 lg:px-10">
          <div className="mx-auto max-w-3xl space-y-14">
            {faqGroups.map((group) => (
              <div key={group.group}>
                <h2 className="mb-3 font-['Archivo'] font-extrabold uppercase text-[11px] tracking-[0.3em] text-[#B58900]">
                  {group.group}
                </h2>
                <div className="border-t border-black/30">
                  {group.items.map((item, idx) => {
                    const key = `${group.group}-${idx}`;
                    const isOpen = openKey === key;
                    return (
                      <div key={key} className="border-b border-black/30">
                        <button
                          onClick={() => toggle(key)}
                          className="flex w-full items-center justify-between py-5 text-left group"
                        >
                          <span className="font-['Archivo'] font-bold text-base text-black group-hover:text-[#B58900] transition-colors">
                            {item.q}
                          </span>
                          <span className="ml-4 flex-shrink-0 text-black">
                            {isOpen ? <Minus size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
                          </span>
                        </button>
                        <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 pb-5 opacity-100' : 'max-h-0 opacity-0'}`}>
                          <p className="text-sm leading-relaxed text-black/65 pr-8">{item.a}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Still have questions ── */}
        <div className="border-t-2 border-b-2 border-black bg-[#FFD400] px-6 py-12 lg:px-10">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 sm:flex-row">
            <MessageCircle size={32} strokeWidth={1.5} className="flex-shrink-0 text-black" />
            <div className="flex-1">
              <p className="font-['Archivo'] font-extrabold uppercase text-lg text-black">Still have questions?</p>
              <p className="mt-1 text-sm text-black/70">Our support team responds to every inquiry — no bots, no scripts.</p>
            </div>
            <Link
              href="/contact"
              className="border-2 border-black bg-black px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] transition hover:bg-white hover:text-black whitespace-nowrap"
            >
              Contact Us
            </Link>
          </div>
        </div>

        <ReadIntoSection />
      </Layout>
    </>
  );
}