// pages/products/[id].js
// NOTE: File is still named [id].js (routes /products/:slug) — the DB field
// is called `slug`, matching the rest of the app's existing convention.

import Head from 'next/head';
import SingleProductLayout from '@/components/products/single/SingleProductLayout';
import ProductGallery from '@/components/products/single/ProductGallery';
import ProductInfo from '@/components/products/single/ProductInfo';
import ProductAccordion from '@/components/products/single/ProductAccordion';
import ProductReviews from '@/components/products/single/ProductReviews';
import RelatedProducts from '@/components/products/single/RelatedProducts';
import { products } from '@/data/products/productsData';
import { getRelatedProducts } from '@/data/products/relatedProductsData';
import { getReviewsForProduct, getReviewsSummary } from '@/data/products/reviewsData';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

// NOTE (MVP Step 1 — Frontend): Product, related-products, and reviews data
// all come from local mock files instead of MongoDB (Product/Review models).
// Real DB-backed lookups (with view-count tracking, populated category/brand
// refs, and the real Review model) return in Step 2 (Database) / Step 3
// (Backend). Session/auth (for admin review moderation) is kept real since
// NextAuth is already fully wired up.
export async function getServerSideProps({ params, req, res }) {
  const product = products.find((p) => p.slug === params.id && p.status === 'Active');

  if (!product) {
    return { notFound: true };
  }

  const relatedProducts = getRelatedProducts(product, 8);
  const reviews = getReviewsForProduct(product.id);
  const reviewsSummary = getReviewsSummary(product.id);

  const session = await getServerSession(req, res, authOptions);
  const isAdmin = session?.user?.role === 'admin';

  return {
    props: {
      product,
      relatedProducts,
      reviews,
      reviewsSummary,
      isAdmin,
    },
  };
}

export default function SingleProductPage({ product, relatedProducts, reviews, reviewsSummary, isAdmin }) {

  const siteUrl = "https://novamart.com";
  const productUrl = `${siteUrl}/products/${product.slug}`;
  const mainImage = product.images?.[0] || `${siteUrl}/logo.png`;
  const price = product.salePrice || product.price;

  const availabilityMap = {
    "in-stock": "https://schema.org/InStock",
    "low-stock": "https://schema.org/LimitedAvailability",
    "out-of-stock": "https://schema.org/OutOfStock",
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    image: product.images,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand?.name ?? "NovaMart" },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "BDT",
      price: price,
      availability: availabilityMap[product.stock] || "https://schema.org/InStock",
    },
    ...(reviewsSummary?.total > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: reviewsSummary.average.toFixed(1),
        reviewCount: reviewsSummary.total,
      },
    }),
  };

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: product.category?.name ?? product.type, href: `/shop?category=${product.category?.slug ?? ''}` },
    { label: product.name },
  ];

  return (
    <>
    <Head>
        <title>{product.name} | NovaMart</title>
        <meta name="description" content={(product.shortDescription || product.description).slice(0, 160)} />
        <link rel="canonical" href={productUrl} />

        <meta property="og:title" content={`${product.name} | NovaMart`} />
        <meta property="og:description" content={(product.shortDescription || product.description).slice(0, 160)} />
        <meta property="og:image" content={mainImage} />
        <meta property="og:url" content={productUrl} />
        <meta property="og:type" content="product" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${product.name} | NovaMart`} />
        <meta name="twitter:description" content={(product.shortDescription || product.description).slice(0, 160)} />
        <meta name="twitter:image" content={mainImage} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

    <SingleProductLayout
      breadcrumbItems={breadcrumbItems}
      relatedProducts={<RelatedProducts products={relatedProducts} />}
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} alt={product.name} />
        <ProductInfo product={product} />
      </div>

      <ProductAccordion product={product} />
      <ProductReviews reviews={reviews} summary={reviewsSummary} productId={product._id || product.id} isAdmin={isAdmin} />
    </SingleProductLayout>
     </>
  );
}