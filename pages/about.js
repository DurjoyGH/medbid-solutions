// pages/about.js
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Truck, Star, Users } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import HighlightStrip from '@/components/content/HighlightStrip';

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
        <ContentHero label="About Us" title="About Us" intro={`MedBid Solutions was built to bring everyday essentials — electronics, home goods, beauty, sports, and more — into one place, backed by secure payments and dependable delivery across Bangladesh.`} />
        <HighlightStrip items={stats} />

        <section className="container-page grid grid-cols-1 gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="heading-section mt-4">Shopping Should Be Simple.</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-ink/70">{`Too many shoppers in Bangladesh deal with unreliable sellers, hidden fees, and deliveries that never show up. We started MedBid Solutions to fix that — to build a marketplace where every transaction is straightforward, every product is real, and every customer is treated fairly.`}</p>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/70">{`Our catalog is growing every week. If there's a category or brand you'd like to see, our support team is always happy to hear about it.`}</p>
            <Link href="/shop" className="btn btn-primary btn-lg mt-8">
              Browse the Catalog
            </Link>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-mist">
            <Image src="https://picsum.photos/seed/novamart-about/900/700" alt="MedBid Solutions warehouse" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </section>

        <section aria-labelledby="values-h" className="bg-mist py-16 sm:py-20">
          <div className="container-page">
            <h2 id="values-h" className="heading-section mt-4">Our Values</h2>
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {values.map((v) => (
                <li key={v.title} className="card p-6 sm:p-8">
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{v.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{v.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Layout>
    </>
  );
}