// pages/about.js
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Truck, Star, Users } from 'lucide-react';
import Layout from '@/components/layout/Layout';

const stats = [
  { icon: ShieldCheck, label: 'Secure Payments', value: '100%' },
  { icon: Truck,       label: 'Nationwide Delivery', value: '64 Districts' },
  { icon: Star,        label: 'Avg. Customer Rating', value: '4.8 / 5' },
  { icon: Users,       label: 'Happy Customers', value: '50,000+' },
];

const values = [
  {
    title: 'Trust First',
    body: 'Every product on MedBid Solutions is verified before it goes live. Only customers with a confirmed delivered order can leave a review — so the ratings you see reflect real purchases.',
  },
  {
    title: 'Transparent Pricing',
    body: 'No hidden fees. The price you see at checkout is the price you pay — shipping cost is always shown before you confirm, never after.',
  },
  {
    title: 'Reliable Delivery',
    body: 'We work with trusted courier partners and our own fleet in select areas to make sure your order arrives on time, every time.',
  },
  {
    title: 'Real Support',
    body: 'Our customer support team is staffed by real people. Every inquiry — from a missing parcel to a return request — gets a direct, human response.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Head>
        <title>About Us | MedBid Solutions</title>
        <meta name="description" content="Learn about MedBid Solutions — one marketplace for electronics, home, beauty, and more, with secure payments and nationwide delivery." />
        <link rel="canonical" href="https://medbidsolutions.com/about" />
        <meta property="og:title" content="About Us | MedBid Solutions" />
        <meta property="og:description" content="MedBid Solutions is your one-stop marketplace for electronics, home, beauty, and more." />
        <meta property="og:url" content="https://medbidsolutions.com/about" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b border-[#272930]/20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Our Story</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              About Us
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-black/60">
              MedBid Solutions was built to bring everyday essentials — electronics, home goods, beauty, sports, and more — into one place, backed by secure payments and dependable delivery across Bangladesh.
            </p>
          </div>
        </div>

        {/* ── Stats strip ── */}
        <div className="border-b border-[#272930]/20 bg-[#FFD400]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4">
            {stats.map(({ icon: Icon, label, value }, i) => (
              <div
                key={label}
                className={`flex flex-col items-center gap-2 px-6 py-8 text-center ${i < stats.length - 1 ? 'border-r border-[#272930]/20' : ''}`}
              >
                <Icon size={20} strokeWidth={1.75} className="text-black" />
                <p className="font-['Archivo'] font-extrabold text-2xl text-black">{value}</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/60">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Mission ── */}
        <div className="bg-white px-6 py-20 lg:px-10 lg:py-24 border-b border-[#272930]/20">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-16 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Why We Exist</span>
              <h2 className="mt-4 font-['Archivo'] font-extrabold uppercase text-3xl text-black md:text-4xl">
                Shopping Should Be Simple.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-black/70">
                Too many shoppers in Bangladesh deal with unreliable sellers, hidden fees, and deliveries that never show up. We started MedBid Solutions to fix that — to build a marketplace where every transaction is straightforward, every product is real, and every customer is treated fairly.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-black/70">
                Our catalog is growing every week. If there's a category or brand you'd like to see, our support team is always happy to hear about it.
              </p>
              <Link
                href="/shop"
                className="mt-8 inline-flex items-center gap-2 border border-[#272930] bg-[#272930] px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] transition hover:bg-[#FFD400] hover:text-[#272930]"
              >
                Browse the Catalog
              </Link>
            </div>
            <div className="relative aspect-[4/3] w-full border border-[#272930]/20 overflow-hidden">
              <Image
                src="https://picsum.photos/seed/novamart-about/900/700"
                alt="MedBid Solutions warehouse"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* ── Values grid ── */}
        <div className="bg-white px-6 py-20 lg:px-10 border-b border-[#272930]/20">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-12">
              <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">What We Stand For</span>
              <h2 className="mt-3 font-['Archivo'] font-extrabold uppercase text-3xl text-black md:text-4xl">Our Values</h2>
            </div>
            <div className="grid grid-cols-1 gap-px border border-[#272930]/20 sm:grid-cols-2">
              {values.map((v, i) => (
                <div
                  key={v.title}
                  className={`bg-white p-8 md:p-10 ${i % 2 === 0 ? 'sm:border-r border-[#272930]/20' : ''} ${i < 2 ? 'border-b border-[#272930]/20' : ''}`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#B58900]">0{i + 1}</span>
                  <h3 className="mt-3 font-['Archivo'] font-extrabold uppercase text-xl text-black">{v.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-black/65">{v.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}