import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import Collection from '@/models/Collection';
import Archive from '@/models/Archive';

const SITE_URL = 'https://64by4ateliers.com';

function generateSiteMap(products, collections, archives) {
  const staticPages = [
    '', 'shop', 'archive', 'read-into', 'read-into/philosophy',
    'read-into/craftsmanship', 'faqs', 'contact', 'shipping',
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
  ${collections
    .map((c) => `
    <url>
      <loc>${SITE_URL}/shop?collection=${c.slug}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.6</priority>
    </url>`)
    .join('')}
  ${archives
    .map((a) => `
    <url>
      <loc>${SITE_URL}/archive/${a.slug}</loc>
      <changefreq>monthly</changefreq>
      <priority>0.5</priority>
    </url>`)
    .join('')}
</urlset>`;
}

export async function getServerSideProps({ res }) {
  await dbConnect();

  const products = await Product.find({ status: 'Active' }, 'slug updatedAt').lean();
  const collections = await Collection.find({ status: 'Published' }, 'slug').lean();
  const archives = await Archive.find({}, 'slug').lean();

  const sitemap = generateSiteMap(products, collections, archives);

  res.setHeader('Content-Type', 'text/xml');
  res.write(sitemap);
  res.end();

  return { props: {} };
}

export default function SiteMap() {}