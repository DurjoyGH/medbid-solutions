import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import PolicySections from '@/components/content/PolicySections';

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
        <title>Privacy Policy | MedBid Solutions</title>
        <meta name="description" content="MedBid Solutions Privacy Policy — how we collect, use, and protect your personal information." />
        <link rel="canonical" href="https://medbidsolutions.com/privacy-policy" />
        <meta property="og:title" content="Privacy Policy | MedBid Solutions" />
        <meta property="og:description" content="How MedBid Solutions handles your personal data." />
        <meta property="og:url" content="https://medbidsolutions.com/privacy-policy" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <ContentHero label="Privacy Policy" title="Privacy Policy" updated="August 2026" intro={`This Privacy Policy explains what personal information MedBid Solutions collects when you use our platform, how we use it, and the choices you have. By using MedBid Solutions, you agree to the collection and use of information in accordance with this policy.`} />
        <PolicySections sections={sections} />
      </Layout>
    </>
  );
}