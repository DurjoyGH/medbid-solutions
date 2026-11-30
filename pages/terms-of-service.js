// pages/terms-of-service.js
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import PolicySections from '@/components/content/PolicySections';
import { getPublicPage } from '@/lib/content/server';

// The words are edited in Admin > Policies & FAQs.
export async function getServerSideProps() {
  return { props: await getPublicPage('terms-of-service') };
}

export default function TermsOfServicePage({ content, updated }) {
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
        <ContentHero label="Terms of Service" title={content.hero.title} updated={updated} intro={content.hero.intro} />
        <PolicySections sections={content.sections} />
      </Layout>
    </>
  );
}