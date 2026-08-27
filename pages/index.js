// pages/index.js
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import HeroSection from '@/components/home/Hero/HeroSection';
import ManifestoSection from '@/components/home/Manifesto/ManifestoSection';
import CollectionSection from '@/components/home/Collections/CollectionSection';
import TrustBadgesSection from '@/components/home/TrustBadges/TrustBadgesSection';
import ReadyToWearSection from '@/components/home/ReadyToWear/ReadyToWearSection';
import BestSellersSection from '@/components/home/BestSellers/BestSellersSection';
import NewArrivalsSection from '@/components/home/NewArrivals/NewArrivalsSection';
import BrandsSection from '@/components/home/Brands/BrandsSection';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

import { categories } from '@/data/home/collectionData';
import { dealsPromo } from '@/data/home/promoData';
import { bestSellerProducts } from '@/data/home/featuredProductsData';
import { newArrivalProducts } from '@/data/home/newArrivalsData';

// NOTE (MVP Step 1 — Frontend): This page currently uses local mock data for
// every section instead of the Homepage Mongoose model / getServerSideProps.
// Admin-editable CMS wiring (Homepage model, /api/admin/homepage) will be
// reconnected in Step 2 (Database) and Step 3 (Backend), per SRS FR-029.
// The old "Archive" (seasonal) section has been dropped — it has no
// equivalent in the SRS — and replaced with a generic "New Arrivals" section.

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "NovaMart",
  url: "https://novamart.com",
  logo: "https://novamart.com/logo.png",
  description:
    "NovaMart is an online marketplace offering thousands of products across electronics, home, beauty, and more — with secure payments and nationwide delivery across Bangladesh.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dhaka",
    addressCountry: "BD"
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+880-1570-237565",
    contactType: "customer service",
    email: "support@novamart.com"
  },
  sameAs: [
    "https://www.instagram.com/",
    "https://www.facebook.com/",
    "https://www.pinterest.com/",
    "https://www.tiktok.com/"
  ]
};

export default function Home() {
  return (
    <>
      <Head>
        <title>NovaMart | Shop Everything, Delivered Fast</title>
        <meta
          name="description"
          content="NovaMart is Bangladesh's online marketplace for electronics, home, beauty and more — secure payments, nationwide delivery, and easy returns."
        />
        <link rel="canonical" href="https://novamart.com/" />
        <meta property="og:title" content="NovaMart" />
        <meta
          property="og:description"
          content="Shop thousands of products across every category, with secure payments and nationwide delivery."
        />
        <meta property="og:image" content="https://novamart.com/logo.png" />
        <meta property="og:url" content="https://novamart.com/" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="NovaMart | Shop Everything, Delivered Fast" />
        <meta
          name="twitter:description"
          content="Bangladesh's online marketplace for electronics, home, beauty and more."
        />
        <meta name="twitter:image" content="https://novamart.com/logo.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </Head>
      <Layout>
        <HeroSection />
        <ManifestoSection />
        <CollectionSection collections={categories} />
        <TrustBadgesSection />
        <ReadyToWearSection data={dealsPromo} />
        <BestSellersSection products={bestSellerProducts} />
        <NewArrivalsSection products={newArrivalProducts} />
        <BrandsSection />
        <ReadIntoSection />
      </Layout>
    </>
  );
}