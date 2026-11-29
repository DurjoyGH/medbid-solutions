// pages/shipping.js
import Head from 'next/head';
import { Truck, Clock, MapPin, Package } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import HighlightStrip from '@/components/content/HighlightStrip';
import PolicySections from '@/components/content/PolicySections';
import CtaBand from '@/components/content/CtaBand';
import { getSettings } from '@/lib/settings/server';
import { DELIVERY_AREAS, deliveryOption } from '@/lib/orders/delivery';

const buildHighlights = (shipping) => [
  { icon: Truck,   title: 'Nationwide Coverage',      body: 'We deliver to all 64 districts of Bangladesh via trusted courier partners.' },
  { icon: Clock,   title: `Dhaka City: ${shipping.deliveryDaysDhakaCity} Days`, body: `Orders inside Dhaka city are typically delivered within ${shipping.deliveryDaysDhakaCity} business days.` },
  { icon: MapPin,  title: `Elsewhere: ${shipping.deliveryDaysOutsideDhaka} Days`, body: `Dhaka division takes ${shipping.deliveryDaysDhakaDivision} business days, other divisions ${shipping.deliveryDaysOutsideDhaka}.` },
  { icon: Package, title: 'Own Fleet Available',       body: 'In select Dhaka areas, our own delivery fleet offers faster turnaround.' },
];

const costText = (shipping) =>
  `${DELIVERY_AREAS.map((area) => {
    const { label, fee, days } = deliveryOption(area.key, shipping);
    return `${label}: ৳${fee}, ${days} business days.`;
  }).join(' ')} The cost is shown at checkout before you confirm your order.`;

const freeText = (shipping) =>
  shipping.freeShippingThreshold > 0
    ? `Orders of ৳${shipping.freeShippingThreshold.toLocaleString('en-US')} or more (after discounts) are delivered free.`
    : 'Free shipping may be offered from time to time. When it is, it is shown at checkout.';

const buildSections = (shipping) => [
  {
    title: 'Shipping Methods',
    content: [
      { heading: 'Courier Partner Delivery', body: 'For most locations, your order is handed to a trusted courier partner. The courier name and tracking reference are shown in your order details once the order is dispatched.' },
      { heading: 'Own-Fleet Delivery', body: 'In select areas within Dhaka metropolitan zone, our own delivery team can deliver your order faster than a courier. When available, this option is shown at checkout alongside the courier option.' },
    ],
  },
  {
    title: 'Shipping Costs',
    content: [
      { heading: 'Delivery charges', body: costText(shipping) },
      { heading: 'Free shipping', body: freeText(shipping) },
    ],
  },
  {
    title: 'Order Processing',
    content: [
      { heading: 'When does processing start?', body: 'Orders are processed on business days (Saturday–Thursday, 9 AM–6 PM Bangladesh Standard Time). Orders placed after 3 PM may be processed the following business day.' },
      { heading: 'Public holidays', body: 'Processing and delivery may be delayed around public holidays. Any expected delays will be communicated at checkout or via your order confirmation.' },
    ],
  },
  {
    title: 'Tracking Your Order',
    content: [
      { heading: 'Account holders', body: 'Log in to your account and visit Orders to see real-time status updates, courier name, and tracking reference for every order.' },
      { heading: 'Guest orders', body: 'Visit the Track Your Order page and enter your order number along with the phone number used at checkout. No account or login is required.' },
    ],
  },
  {
    title: 'Damaged or Missing Orders',
    content: [
      { heading: 'Item arrived damaged', body: 'If your item arrived damaged or incorrect, contact our support team within 48 hours of delivery. Keep the original packaging — it is required for the return or replacement process.' },
      { heading: 'Order not arrived', body: 'If your order has not arrived by the estimated delivery date, first check your tracking details. If the courier shows delivery but you have not received the parcel, contact us immediately.' },
    ],
  },
];

// Read on each visit, so a change in admin Settings shows at once.
export async function getServerSideProps() {
  const { ordersShipping } = await getSettings();
  return { props: { shipping: JSON.parse(JSON.stringify(ordersShipping)) } };
}

export default function ShippingPage({ shipping }) {
  return (
    <>
      <Head>
        <title>Shipping & Delivery | MedBid Solutions</title>
        <meta name="description" content="Shipping and delivery information for MedBid Solutions orders — nationwide delivery, costs, timelines, and tracking." />
        <link rel="canonical" href="https://medbidsolutions.com/shipping" />
        <meta property="og:title" content="Shipping & Delivery | MedBid Solutions" />
        <meta property="og:description" content="Shipping and delivery information for MedBid Solutions." />
        <meta property="og:url" content="https://medbidsolutions.com/shipping" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <ContentHero label="Shipping & Delivery" title="Shipping & Delivery" updated="August 2026" intro="Nationwide delivery, clear costs and real-time tracking for every order." />
        <HighlightStrip items={buildHighlights(shipping)} />
        <PolicySections sections={buildSections(shipping)} itemsKey="content" bodyKey="body" />
        <CtaBand icon={Truck} title="Need to track an order right now?" href="/track-order" label="Track Your Order" />
      </Layout>
    </>
  );
}