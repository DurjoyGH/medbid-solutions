import Head from 'next/head';
import { Check } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

const sections = [
  {
    title: '1. Information We Collect',
    items: [
      { heading: 'Account information', text: 'When you register, we collect your name, email address, phone number, and a hashed password. We never store your password in plain text.' },
      { heading: 'Order information', text: 'When you place an order, we collect your delivery address, payment method selection, and order details. For digital payments, the transaction is processed by our payment gateway (SSLCommerz) — we do not store card numbers or mobile wallet PINs.' },
      { heading: 'Usage data', text: 'We collect standard server-side logs (IP address, browser type, pages visited, timestamps) to maintain security and improve our platform. We do not sell this data to third parties.' },
    ],
  },
  {
    title: '2. How We Use Your Information',
    items: [
      { heading: 'Order processing', text: 'We use your name, phone number, and delivery address solely to process and deliver your order, and to contact you about that order if needed.' },
      { heading: 'Account management', text: 'Your email address is used to send order confirmations, status updates, and (if you opt in) promotional communications. You can unsubscribe from marketing emails at any time.' },
      { heading: 'Security', text: 'We use login activity logs to detect suspicious account behaviour and protect you from unauthorised access.' },
    ],
  },
  {
    title: '3. How We Share Your Information',
    items: [
      { heading: 'Delivery partners', text: 'We share your name, phone number, and delivery address with the courier partner assigned to deliver your order. They are not permitted to use this data for any other purpose.' },
      { heading: 'Payment processors', text: 'For digital payments, order amount and transaction reference are shared with our payment gateway. We do not share your full payment credentials.' },
      { heading: 'No data sales', text: 'We do not sell, rent, or lease your personal information to any third party for marketing or advertising purposes.' },
    ],
  },
  {
    title: '4. Data Retention',
    items: [
      { heading: 'Active accounts', text: 'We retain your account and order data for as long as your account is active, and for 5 years thereafter for legal and accounting purposes.' },
      { heading: 'Account deletion', text: 'You may request account deletion by contacting our support team. Upon deletion, your personal data is removed from our active databases within 30 days, except where retention is required by law.' },
    ],
  },
  {
    title: '5. Cookies',
    items: [
      { heading: 'What we use cookies for', text: 'We use session cookies to keep you logged in, and local storage to preserve your guest cart between visits. We do not use third-party tracking cookies for advertising.' },
      { heading: 'Managing cookies', text: 'You can clear cookies and local storage data from your browser settings at any time. Clearing session cookies will log you out of your account.' },
    ],
  },
  {
    title: '6. Your Rights',
    items: [
      { heading: 'Access and correction', text: 'You can view and update your name, email, phone number, and delivery addresses at any time from your account settings.' },
      { heading: 'Data portability and deletion', text: 'You may contact our support team to request a copy of your data or to request deletion of your account and associated personal information.' },
    ],
  },
  {
    title: '7. Changes to This Policy',
    items: [
      { heading: 'Notification', text: 'If we make material changes to this Privacy Policy, we will update the "Last Updated" date at the top of the page and, where appropriate, notify you by email or via a notice in your account.' },
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <Head>
        <title>Privacy Policy | NovaMart</title>
        <meta name="description" content="NovaMart Privacy Policy — how we collect, use, and protect your personal information." />
        <link rel="canonical" href="https://novamart.com/privacy-policy" />
        <meta property="og:title" content="Privacy Policy | NovaMart" />
        <meta property="og:description" content="How NovaMart handles your personal data." />
        <meta property="og:url" content="https://novamart.com/privacy-policy" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Legal</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-black/40">Last Updated: August 2026</p>
          </div>
        </div>

        {/* ── Intro notice ── */}
        <div className="border-b-2 border-black bg-[#FFD400] px-6 py-5 lg:px-10">
          <p className="mx-auto max-w-3xl text-sm leading-relaxed text-black/75">
            This Privacy Policy explains what personal information NovaMart collects when you use our platform, how we use it, and the choices you have. By using NovaMart, you agree to the collection and use of information in accordance with this policy.
          </p>
        </div>

        {/* ── Sections ── */}
        <div className="bg-white px-6 py-16 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl space-y-12">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-5 border-b border-black/30 pb-3 font-['Archivo'] font-extrabold uppercase text-lg text-black">
                  {section.title}
                </h2>
                <div className="space-y-4">
                  {section.items.map((item) => (
                    <div key={item.heading} className="flex gap-3">
                      <Check size={20} strokeWidth={2.5} className="flex-shrink-0 text-[#FFD400] self-start mt-[2px]" />
                      <div>
                        <p className="font-['Archivo'] font-bold text-sm text-black">{item.heading}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-black/65">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <ReadIntoSection />
      </Layout>
    </>
  );
}