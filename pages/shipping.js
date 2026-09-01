// pages/shipping.js
import Head from 'next/head';
import Link from 'next/link';
import { Truck, Clock, MapPin, Package, Check } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

const highlights = [
  { icon: Truck,   title: 'Nationwide Coverage',      body: 'We deliver to all 64 districts of Bangladesh via trusted courier partners.' },
  { icon: Clock,   title: 'Dhaka: 1–2 Days',          body: 'Orders inside Dhaka are typically delivered within 1–2 business days.' },
  { icon: MapPin,  title: 'Outside Dhaka: 3–5 Days',  body: 'Courier deliveries to other districts take 3–5 business days.' },
  { icon: Package, title: 'Own Fleet Available',       body: 'In select Dhaka areas, our own delivery fleet offers faster turnaround.' },
];

const sections = [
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
      { heading: 'How cost is calculated', body: 'Shipping cost is calculated automatically at checkout based on your delivery zone (Inside Dhaka or Outside Dhaka) and the total weight or volume of your order. The full shipping cost is always shown before you confirm your order — no surprises at the door.' },
      { heading: 'Free shipping thresholds', body: 'Free shipping is periodically offered on orders above a certain value. When active, the threshold and eligibility will be shown in the cart and at checkout.' },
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

export default function ShippingPage() {
  return (
    <>
      <Head>
        <title>Shipping & Delivery | NovaMart</title>
        <meta name="description" content="Shipping and delivery information for NovaMart orders — nationwide delivery, costs, timelines, and tracking." />
        <link rel="canonical" href="https://novamart.com/shipping" />
        <meta property="og:title" content="Shipping & Delivery | NovaMart" />
        <meta property="og:description" content="Shipping and delivery information for NovaMart." />
        <meta property="og:url" content="https://novamart.com/shipping" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Delivery Info</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Shipping &amp; Delivery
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

        {/* ── Policy sections ── */}
        <div className="bg-white px-6 py-16 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl space-y-12">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-5 border-b border-black/30 pb-3 font-['Archivo'] font-extrabold uppercase text-xl text-black">
                  {section.title}
                </h2>
                <div className="space-y-5">
                  {section.content.map((item) => (
                    <div key={item.heading} className="flex items-center gap-3">
                      <Check size={20} strokeWidth={2.5} className="flex-shrink-0 text-[#FFD400] self-start mt-[2px]" />
                      <div>
                        <p className="font-['Archivo'] font-bold text-sm text-black">{item.heading}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-black/65">{item.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CTA ── */}
        <div className="border-b-2 border-black bg-[#FFD400] px-6 py-10 lg:px-10">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 sm:flex-row">
            <p className="flex-1 font-['Archivo'] font-bold uppercase text-black text-lg">
              Need to track an order right now?
            </p>
            <Link
              href="/track-order"
              className="border-2 border-black bg-black px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] transition hover:bg-white hover:text-black whitespace-nowrap"
            >
              Track Your Order
            </Link>
          </div>
        </div>

        <ReadIntoSection />
      </Layout>
    </>
  );
}