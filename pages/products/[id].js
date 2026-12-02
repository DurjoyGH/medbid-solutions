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
import { formatDate } from '@/utils/format';
import { toParagraph } from '@/utils/lines';
import { isShowableAvatar } from '@/lib/media/avatar';

export async function getServerSideProps({ params, req, res }) {
  const product = await getProductBySlug(params.id);
  if (!product) return { notFound: true };

  const session = await getServerSession(req, res, authOptions);
  // Moderating reviews (and seeing hidden ones) is a catalogue permission.
  const isAdmin = session?.user?.accountType === 'admin' && Boolean(session.user.permissions?.includes('Products'));

  const [relatedProducts, rawReviews] = await Promise.all([
    getRelatedProducts(product, 8),
    Review.find({ product: product.id, ...(isAdmin ? {} : { status: 'Approved' }) }).populate('user', 'name image').sort({ createdAt: -1 }).lean(),
  ]);

  // Only what the page shows: the stored review also holds order and staff ids.
  const reviews = rawReviews.map((r) => {
    const name = r.user?.name || r.guestName || 'Customer';
    return {
      id: r._id.toString(),
      name,
      initials: name.split(/\s+/).map((part) => Array.from(part)[0] || '').join('').substring(0, 2).toUpperCase(),
      // Registered customers with a photo; only pictures from our library or their Google/Facebook account.
      image: isShowableAvatar(r.user?.image) ? r.user.image : '',
      date: formatDate(r.createdAt),
      rating: r.rating,
      text: r.reviewText,
      status: r.status,
      verified: Boolean(r.order),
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

  const shortDescStr = toParagraph(product.shortDescription);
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
      <SingleProductLayout breadcrumbItems={breadcrumbItems} relatedProducts={relatedProducts.length ? <RelatedProducts products={relatedProducts} /> : null}>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          {/* A new product starts again from its first photo. */}
          <ProductGallery key={product.slug} images={product.images} alt={product.name} />
          <ProductInfo key={product.slug} product={product} />
        </div>
        <ProductTabs product={product} reviews={reviews} summary={reviewsSummary} isAdmin={isAdmin} />
      </SingleProductLayout>
    </>
  );
}