// pages/terms-of-service.js
import Head from 'next/head';
import { Check } from 'lucide-react';
import Layout from '@/components/layout/Layout';

const sections = [
  {
    title: '1. Acceptance of Terms',
    items: [
      { text: 'By accessing or using the MedBid Solutions platform (website, mobile browser, or any associated service), you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use the platform.' },
    ],
  },
  {
    title: '2. Eligibility',
    items: [
      { heading: 'Age requirement', text: 'You must be at least 18 years old, or have parental/guardian consent, to create an account or place an order on MedBid Solutions.' },
      { heading: 'Account responsibility', text: 'You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. Notify us immediately if you suspect unauthorised access.' },
    ],
  },
  {
    title: '3. Products and Pricing',
    items: [
      { heading: 'Accuracy', text: 'We strive to ensure that all product descriptions, images, and prices are accurate. However, errors may occur. In the event of a pricing error, we reserve the right to cancel the affected order and issue a full refund.' },
      { heading: 'Availability', text: 'Product availability is subject to change without notice. If an item becomes unavailable after your order is placed, we will notify you and issue a full refund for that item.' },
      { heading: 'Prices', text: 'All prices are displayed in Bangladeshi Taka (BDT) and are inclusive of applicable taxes unless stated otherwise. Shipping costs are shown separately at checkout.' },
    ],
  },
  {
    title: '4. Orders and Payments',
    items: [
      { heading: 'Order confirmation', text: 'An order is not confirmed until you receive an order confirmation message. We reserve the right to refuse or cancel any order at our discretion, including in cases of suspected fraud.' },
      { heading: 'Payment', text: 'By providing payment information, you represent that you are authorised to use the payment method. All digital transactions are processed through our payment gateway and are subject to its terms.' },
      { heading: 'Cancellation', text: 'You may cancel an order within 12 hours of placement, provided it has not yet been dispatched. After dispatch, cancellations are not possible — please refer to our Returns Policy.' },
    ],
  },
  {
    title: '5. Delivery',
    items: [
      { text: 'Delivery timelines are estimates only and are not guaranteed. MedBid Solutions is not liable for delays caused by circumstances outside our control, including courier failures, natural disasters, or public holidays. Refer to our Shipping & Delivery Policy for full details.' },
    ],
  },
  {
    title: '6. Returns and Refunds',
    items: [
      { text: 'Returns and refunds are governed by our Returns & Refunds Policy, which is incorporated into these Terms by reference. By placing an order, you agree to the terms of that policy.' },
    ],
  },
  {
    title: '7. Prohibited Conduct',
    items: [
      { text: 'You agree not to: use the platform for any unlawful purpose; submit false or misleading information; attempt to gain unauthorised access to any part of the platform; scrape, crawl, or data-mine the platform without prior written consent; or interfere with the security or integrity of the platform.' },
    ],
  },
  {
    title: '8. Intellectual Property',
    items: [
      { text: 'All content on the MedBid Solutions platform — including logos, text, images, and software — is the property of MedBid Solutions or its licensors and is protected by applicable intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.' },
    ],
  },
  {
    title: '9. Limitation of Liability',
    items: [
      { text: 'To the fullest extent permitted by law, MedBid Solutions shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform or any products purchased through it. Our total liability for any claim arising from a specific order shall not exceed the value of that order.' },
    ],
  },
  {
    title: '10. Changes to These Terms',
    items: [
      { text: 'We may update these Terms of Service at any time. The updated version will be posted on this page with a revised "Last Updated" date. Continued use of the platform after any changes constitutes your acceptance of the new terms.' },
    ],
  },
  {
    title: '11. Governing Law',
    items: [
      { text: "These Terms are governed by and construed in accordance with the laws of the People's Republic of Bangladesh. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh." },
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <>
      <Head>
        <title>Terms of Service | MedBid Solutions</title>
        <meta name="description" content="MedBid Solutions Terms of Service — the rules governing your use of the MedBid Solutions platform." />
        <link rel="canonical" href="https://medbidsolutions.com/terms-of-service" />
        <meta property="og:title" content="Terms of Service | MedBid Solutions" />
        <meta property="og:description" content="Terms of Service for MedBid Solutions." />
        <meta property="og:url" content="https://medbidsolutions.com/terms-of-service" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b border-[#272930]/20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Legal</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Terms of Service
            </h1>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-black/40">Last Updated: August 2026</p>
          </div>
        </div>

        {/* ── Intro notice ── */}
        <div className="border-b border-[#272930]/20 bg-[#FFD400] px-6 py-5 lg:px-10">
          <p className="mx-auto max-w-3xl text-sm leading-relaxed text-black/75">
            Please read these Terms of Service carefully before using MedBid Solutions. These terms form a legally binding agreement between you and MedBid Solutions regarding your use of our platform and services.
          </p>
        </div>

        {/* ── Sections ── */}
        <div className="bg-white px-6 py-16 lg:px-10 border-b border-[#272930]/20">
          <div className="mx-auto max-w-3xl space-y-12">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-5 border-b border-[#272930]/20 pb-3 font-['Archivo'] font-extrabold uppercase text-lg text-black">
                  {section.title}
                </h2>
                <div className="space-y-4">
                  {section.items.map((item, i) => (
                    <div key={i} className="flex gap-3">
                      <Check size={20} strokeWidth={2.5} className="flex-shrink-0 text-[#FFD400] self-start mt-[2px]" />
                      <div>
                        {item.heading && (
                          <p className="font-['Archivo'] font-bold text-sm text-black">{item.heading}</p>
                        )}
                        <p className={`text-sm leading-relaxed text-black/65 ${item.heading ? 'mt-0.5' : ''}`}>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    </>
  );
}