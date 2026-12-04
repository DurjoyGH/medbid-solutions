import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import Category from '@/models/Category';
import BlogPost from '@/models/BlogPost';
import { visible } from '@/lib/blog/server';

const SITE_URL = 'https://medbidsolutions.com';

function generateSiteMap(products, categories, blogPosts) {
  const staticPages = [
    '', 'shop', 'blog', 'faqs', 'contact', 'shipping',
    'size-guide', 'returns', 'privacy-policy', 'terms-of-service'
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages
    .map((page) => `
    <url>
      <loc>${SITE_URL}/${page}</loc>
      <changefreq>weekly</changefreq>
      <priority>${page === '' ? '1.0' : '0.7'}</priority>
    </url>`)
    .join('')}
  ${products
    .map((p) => `
    <url>
      <loc>${SITE_URL}/products/${p.slug}</loc>
      <lastmod>${new Date(p.updatedAt).toISOString()}</lastmod>
      <changefreq>weekly</changefreq>
      <priority>0.9</priority>
    </url>`)
    .join('')}
  ${categories
    .map((c) => `
    <url>
      <loc>${SITE_URL}/shop?category=${c.slug}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.6</priority>
    </url>`)
    .join('')}
  ${blogPosts
    .map((b) => `
    <url>
      <loc>${SITE_URL}/blog/${b.slug}</loc>
      <changefreq>monthly</changefreq>
      <priority>0.5</priority>
    </url>`)
    .join('')}
</urlset>`;
}

export async function getServerSideProps({ res }) {
  await dbConnect();

  const products = await Product.find({ status: 'Active' }, 'slug updatedAt').lean();
  const categories = await Category.find({ isActive: true }, 'slug').lean();
  const blogPosts = await BlogPost.find(visible(), 'slug').lean();

  const sitemap = generateSiteMap(products, categories, blogPosts);

  res.setHeader('Content-Type', 'text/xml');
  res.write(sitemap);
  res.end();

  return { props: {} };
}

export default function SiteMap() {}