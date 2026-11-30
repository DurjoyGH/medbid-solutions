import { jsonLdString } from '@/utils/jsonLd';
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import HeroSection from '@/components/home/Hero/HeroSection';
import CollectionSection from '@/components/home/Collections/CollectionSection';
import TrustBadgesSection from '@/components/home/TrustBadges/TrustBadgesSection';
import ReadyToWearSection from '@/components/home/ReadyToWear/ReadyToWearSection';
import BestSellersSection from '@/components/home/BestSellers/BestSellersSection';
import NewArrivalsSection from '@/components/home/NewArrivals/NewArrivalsSection';
import BrandsSection from '@/components/home/Brands/BrandsSection';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';
import { readHomeContent } from '@/lib/home/content';
import { getHomeData } from '@/lib/home/data';

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MedBid Solutions",
  url: "https://medbidsolutions.com",
  logo: "https://medbidsolutions.com/logo.png",
  description:
    "MedBid Solutions is an online marketplace offering thousands of products across electronics, home, beauty, and more — with secure payments and nationwide delivery across Bangladesh.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dhaka",
    addressCountry: "BD"
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+880-1570-237565",
    contactType: "customer service",
    email: "support@medbidsolutions.com"
  },
  sameAs: [
    "https://www.instagram.com/",
    "https://www.facebook.com/",
    "https://www.pinterest.com/",
    "https://www.tiktok.com/"
  ]
};

export default function Home({ content, data }) {
  return (
    <>
      <Head>
        <title>MedBid Solutions | Shop Everything, Delivered Fast</title>
        <meta
          name="description"
          content="MedBid Solutions is Bangladesh's online marketplace for electronics, home, beauty and more — secure payments, nationwide delivery, and easy returns."
        />
        <link rel="canonical" href="https://medbidsolutions.com/" />
        <meta property="og:title" content="MedBid Solutions" />
        <meta
          property="og:description"
          content="Shop thousands of products across every category, with secure payments and nationwide delivery."
        />
        <meta property="og:image" content="https://medbidsolutions.com/logo.png" />
        <meta property="og:url" content="https://medbidsolutions.com/" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="MedBid Solutions | Shop Everything, Delivered Fast" />
        <meta
          name="twitter:description"
          content="Bangladesh's online marketplace for electronics, home, beauty and more."
        />
        <meta name="twitter:image" content="https://medbidsolutions.com/logo.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(organizationJsonLd) }}
        />
      </Head>
      <Layout>
        <HeroSection hero={content.hero} slides={data.slides} />
        {content.newArrivals.show ? <NewArrivalsSection heading={content.newArrivals} products={data.newArrivals} /> : null}
        {content.bestSellers.show ? <BestSellersSection heading={content.bestSellers} products={data.bestSellers} /> : null}
        {content.categories.show ? <CollectionSection heading={content.categories} shelf={data.categoryShelf} /> : null}
        {content.brands.show ? <BrandsSection heading={content.brands} brands={data.brands} /> : null}
        {content.trustBadges.show ? <TrustBadgesSection data={content.trustBadges.items} /> : null}
        {content.deals.show ? <ReadyToWearSection data={content.deals} /> : null}
        {content.articles.show ? <ReadIntoSection heading={content.articles} posts={data.articles} /> : null}
      </Layout>
    </>
  );
}

// The page is built ahead of time and served from that copy, so a visit does not
// wait for the database. It is rebuilt at most once a minute, and at once after a
// save in admin. If a rebuild fails, visitors keep getting the last good copy.
export async function getStaticProps() {
  const { content } = await readHomeContent();
  const data = await getHomeData(content);
  return { props: JSON.parse(JSON.stringify({ content, data })), revalidate: 60 };
}
