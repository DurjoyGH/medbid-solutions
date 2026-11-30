// pages/shipping.js
import Head from 'next/head';
import { Truck } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import HighlightStrip from '@/components/content/HighlightStrip';
import PolicySections from '@/components/content/PolicySections';
import CtaBand from '@/components/content/CtaBand';
import { getPublicPage } from '@/lib/content/server';
import { withIcons } from '@/components/content/icons';

// The words are edited in Admin > Policies & FAQs; times and charges in them
// come from Settings. Read on each visit, so a change shows at once.
export async function getServerSideProps() {
  return { props: await getPublicPage('shipping') };
}

export default function ShippingPage({ content, updated }) {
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
        <ContentHero label="Shipping & Delivery" title={content.hero.title} updated={updated} intro={content.hero.intro} />
        <HighlightStrip items={withIcons(content.highlights)} />
        <PolicySections sections={content.sections} />
        <CtaBand icon={Truck} title={content.cta.title} href="/track-order" label={content.cta.label} />
      </Layout>
    </>
  );
}