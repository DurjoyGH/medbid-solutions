// pages/products/[id].js
import { jsonLdString } from '@/utils/jsonLd';
import Head from 'next/head';
import SingleProductLayout from '@/components/products/single/SingleProductLayout';
import ProductGallery from '@/components/products/single/ProductGallery';
import ProductInfo from '@/components/products/single/ProductInfo';
import ProductTabs from '@/components/products/single/ProductTabs';
import RelatedProducts from '@/components/products/single/RelatedProducts';
import { getProductBySlug, getRelatedProducts } from '@/lib/services/productService';
import Review from '@/models/Review';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export async function getServerSideProps({ params, req, res }) {
  const product = await getProductBySlug(params.id);
  if (!product) return { notFound: true };

  const session = await getServerSession(req, res, authOptions);
  // Moderating reviews (and seeing hidden ones) is a catalogue permission.
  const isAdmin = session?.user?.accountType === 'admin' && Boolean(session.user.permissions?.includes('Products'));

  const [relatedProducts, rawReviews] = await Promise.all([
    getRelatedProducts(product, 8),
    Review.find({ product: product.id, ...(isAdmin ? {} : { status: 'Approved' }) }).populate('user', 'name').sort({ createdAt: -1 }).lean(),
  ]);

  const reviews = rawReviews.map(r => {
    const name = r.user?.name || 'Guest User';
    const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return {
      ...r,
      id: r._id.toString(),
      user: r.user ? { ...r.user, id: r.user._id.toString() } : null,
      name,
      initials,
      date: new Date(r.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      text: r.reviewText,
      verified: !!r.order,
      city: r.user?.address?.city || '',
      country: r.user?.address?.country || 'Bangladesh'
    };
  });

  return {
    props: {
      product: JSON.parse(JSON.stringify(product)),
      relatedProducts: JSON.parse(JSON.stringify(relatedProducts)),
      reviews: JSON.parse(JSON.stringify(reviews)),
      reviewsSummary: { average: product.averageRating, total: product.reviewCount },
      isAdmin: isAdmin,
    },
  };
}

export default function SingleProductPage({ product, relatedProducts, reviews, reviewsSummary, isAdmin }) {
  const siteUrl = 'https://medbidsolutions.com';
  const productUrl = `${siteUrl}/products/${product.slug}`;
  const price = product.salePrice || product.price;
  const availabilityMap = { 'in-stock': 'https://schema.org/InStock', 'low-stock': 'https://schema.org/LimitedAvailability', 'out-of-stock': 'https://schema.org/OutOfStock' };

  const shortDescStr = Array.isArray(product.shortDescription) ? product.shortDescription.join(' ') : (product.shortDescription || '');
  const descStr = Array.isArray(product.description) ? product.description.join(' ') : (product.description || '');
  const metaDesc = shortDescStr || descStr;

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: product.name,
    description: metaDesc, image: product.images, sku: product.sku,
    brand: { '@type': 'Brand', name: product.brand?.name ?? 'MedBid Solutions' },
    offers: { '@type': 'Offer', url: productUrl, priceCurrency: 'BDT', price, availability: availabilityMap[product.stock] || 'https://schema.org/InStock' },
    ...(reviewsSummary.total > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: reviewsSummary.average.toFixed(1), reviewCount: reviewsSummary.total } }),
  };

  const breadcrumbItems = [
    { label: 'Home', href: '/' }, { label: 'Shop', href: '/shop' },
    { label: product.rootCategory?.name ?? 'Shop', href: `/shop?category=${product.rootCategory?.slug ?? ''}` },
    { label: product.name },
  ];

  return (
    <>
      <Head>
        <title>{`${product.name} | MedBid Solutions`}</title>
        <meta name="description" content={metaDesc.slice(0, 160)} />
        <link rel="canonical" href={productUrl} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      </Head>
      <SingleProductLayout breadcrumbItems={breadcrumbItems} relatedProducts={<RelatedProducts products={relatedProducts} />}>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          <ProductGallery images={product.images} alt={product.name} />
          <ProductInfo product={product} />
        </div>
        <ProductTabs product={product} reviews={reviews} summary={reviewsSummary} isAdmin={isAdmin} />
      </SingleProductLayout>
    </>
  );
}