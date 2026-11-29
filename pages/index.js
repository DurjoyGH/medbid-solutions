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
import dbConnect from "@/lib/mongodb";
import Homepage from "@/models/Homepage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Brand from "@/models/Brand";
import BlogPost from "@/models/BlogPost";
import { attachVariantsAndStock, getTopSellingProducts } from "@/lib/services/productService";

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

export default function Home({ homepageData }) {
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
        <HeroSection data={homepageData} />
        <NewArrivalsSection products={homepageData.newArrivals} />
        <BestSellersSection products={homepageData.bestSellers} />
        <CollectionSection categoryData={homepageData.categorySection} />
        <BrandsSection brands={homepageData.brands} />
        <TrustBadgesSection data={homepageData.trustBadges} />
        <ReadyToWearSection data={homepageData.dealsPromo} />
        <ReadIntoSection posts={homepageData.latestPosts} />
      </Layout>
    </>
  );
}

export async function getServerSideProps() {
  await dbConnect();
  const hp = await Homepage.getSingleton();
  
  const allCategories = await Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
  
  const mergedCategories = hp.categorySelection
    .filter(sel => sel.visible)
    .map(sel => {
      const cat = allCategories.find(c => c._id.toString() === sel.category.toString());
      if (!cat) return null;
      return {
        id: cat._id.toString(),
        title: cat.name,
        href: `/shop?category=${cat.slug}`,
        image: sel.image || '',
        order: sel.order || 0
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.order - b.order);

  const [rawBestSellers, newArrivals, brandsList, latestPosts] = await Promise.all([
    Product.find({ isBestSeller: true, status: 'Active' })
      .populate('brand')
      .populate('category')
      .sort({ soldCount: -1 })
      .limit(6).lean(),
    Product.find({ isNew: true, status: 'Active' })
      .populate('brand')
      .populate('category')
      .sort({ createdAt: -1 })
      .limit(6).lean(),
    Brand.find({ isActive: true }).select('name slug logo').lean(),
    BlogPost.find({ status: 'Published' }).sort({ publishedAt: -1 }).limit(4).lean()
  ]);

  // Fill up to 6 if fewer than 6 best sellers exist
  let bestSellers = rawBestSellers;
  if (bestSellers.length < 6) {
    const existingIds = bestSellers.map(p => p._id.toString());
    const needed = 6 - bestSellers.length;
    const fillers = await Product.find({
      status: 'Active',
      _id: { $nin: existingIds },
    })
      .populate('brand')
      .populate('category')
      .sort({ soldCount: -1 })
      .limit(needed)
      .lean();
    bestSellers = [...bestSellers, ...fillers];
  }

  const medicalRoot = allCategories.find(c => c.slug === 'medical-equipment' && !c.parentCategory) || allCategories.find(c => !c.parentCategory);

  const subcategories = allCategories
    .filter(c => c.parentCategory && medicalRoot && c.parentCategory.toString() === medicalRoot._id.toString())
    .map(c => ({
      id: c._id.toString(),
      name: c.name,
      slug: c.slug,
    }));

  const rawCategoryProducts = await Product.find({
    status: 'Active',
    ...(medicalRoot ? { rootCategory: medicalRoot._id } : {}),
  })
    .populate('brand')
    .populate('category')
    .sort({ createdAt: -1 })
    .lean();

  const [topSelling, shapedBestSellers, shapedNewArrivals, shapedCategoryProducts] = await Promise.all([
    getTopSellingProducts(5),
    attachVariantsAndStock(bestSellers),
    attachVariantsAndStock(newArrivals),
    attachVariantsAndStock(rawCategoryProducts),
  ]);

  const formatProduct = p => ({
    id: (p._id || p.id).toString(),
    slug: p.slug,
    name: p.name,
    brand: typeof p.brand === 'object' && p.brand ? p.brand.name : (p.brand || ''),
    price: p.price != null ? parseFloat(p.price.toString()) : null,
    salePrice: p.salePrice != null ? parseFloat(p.salePrice.toString()) : null,
    isNew: p.isNew || false,
    isBestSeller: p.isBestSeller || false,
    colors: p.colors || [],
    images: p.images?.map(i => typeof i === 'object' ? i.url : i) || [],
    status: p.status,
    shortDescription: p.shortDescription || [],
    description: p.description || [],
    sizes: p.sizes || [],
    categoryId: p.category?._id ? p.category._id.toString() : (p.category ? p.category.toString() : ''),
    categoryName: typeof p.category === 'object' && p.category?.name ? p.category.name : '',
    categorySlug: typeof p.category === 'object' && p.category?.slug ? p.category.slug : '',
  });

  const homepageData = {
    announcement: hp.announcement || null,
    hero: hp.hero || null,
    heroQuickLinks: hp.heroQuickLinks || [],
    heroStats: hp.heroStats || [],
    dealsPromo: hp.dealsPromo || null,
    trustBadges: hp.trustBadges || [],
    categories: mergedCategories,
    categorySection: {
      categoryName: medicalRoot ? medicalRoot.name : 'Medical Equipment',
      categorySlug: medicalRoot ? medicalRoot.slug : 'medical-equipment',
      subcategories,
      products: shapedCategoryProducts.map(formatProduct),
    },
    topSelling: topSelling.map(formatProduct),
    bestSellers: shapedBestSellers.map(formatProduct),
    newArrivals: shapedNewArrivals.map(formatProduct),
    brands: brandsList.map(b => ({ id: b._id.toString(), slug: b.slug, name: b.name, logo: b.logo || '' })),
    latestPosts: latestPosts.map(bp => ({ 
      id: bp._id.toString(), 
      title: bp.title, 
      slug: bp.slug, 
      category: bp.category,
      coverImage: bp.coverImage || '',
      publishedAt: bp.publishedAt ? bp.publishedAt.toISOString() : null,
      author: bp.author || 'MedBid Solutions',
    }))
  };

  return {
    props: {
      homepageData: JSON.parse(JSON.stringify(homepageData))
    }
  };
}