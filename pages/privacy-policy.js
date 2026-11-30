import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import PolicySections from '@/components/content/PolicySections';
import { getPublicPage } from '@/lib/content/server';

// The words are edited in Admin > Policies & FAQs.
export async function getServerSideProps() {
  return { props: await getPublicPage('privacy-policy') };
}

export default function PrivacyPolicyPage({ content, updated }) {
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
        <ContentHero label="Privacy Policy" title={content.hero.title} updated={updated} intro={content.hero.intro} />
        <PolicySections sections={content.sections} />
      </Layout>
    </>
  );
}