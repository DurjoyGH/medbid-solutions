// lib/home/data.js — what the home page's automatic sections show. Only what is
// displayed is read and sent to the browser.
import dbConnect from '@/lib/mongodb';
import Brand from '@/models/Brand';
import Category from '@/models/Category';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { attachVariantsAndStock } from '@/lib/services/productService';
import { blogPosts } from '@/data/blog/blogData';

const SHELF = 6; // products in one row
const SLIDES = 5; // products in the opening carousel
const FIELDS = 'name slug price salePrice isNew isBestSeller colors images status type category brand shortDescription description createdAt clicks';

const find = (query) => Product.find({ status: 'Active', ...query }).select(FIELDS).populate('brand', 'name slug');
const money = (value) => (value == null ? null : parseFloat(value.toString()));

/** What a product card and its quick view use. */
const toCard = (p) => ({
  id: String(p._id),
  slug: p.slug,
  name: p.name,
  brand: p.brand?.name || '',
  type: p.type || '',
  price: money(p.price),
  salePrice: money(p.salePrice),
  isNew: Boolean(p.isNew),
  colors: p.colors || [],
  images: p.images || [],
  status: p.status,
  sizes: p.sizes || [],
  categoryId: p.category ? String(p.category) : '',
  shortDescription: p.shortDescription || [],
  // The quick view falls back to the long text only when there is no short one.
  description: p.shortDescription?.length ? [] : p.description || [],
});

/** Units sold per product, from orders that went through. */
async function unitsSold() {
  const rows = await Order.aggregate([
    { $match: { status: { $nin: ['pending_payment', 'cancelled', 'returned'] } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } },
    { $sort: { units: -1, _id: 1 } },
    { $limit: 50 },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.units]));
}

async function categoryShelf(slug) {
  const categories = await Category.find({ isActive: true }).select('name slug parentCategory').sort({ displayOrder: 1 }).lean();
  const roots = categories.filter((c) => !c.parentCategory);
  const root = roots.find((c) => c.slug === slug) || roots[0] || null;
  if (!root) return { root: null, subcategories: [], ids: [], allIds: [], total: 0 };

  // Newest first, then the first few of each subcategory: enough for every tab.
  const grouped = await Product.aggregate([
    { $match: { status: 'Active', rootCategory: root._id } },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$category', count: { $sum: 1 }, ids: { $push: '$_id' } } },
    { $project: { count: 1, ids: { $slice: ['$ids', SHELF] } } },
  ]);
  const newest = await Product.find({ status: 'Active', rootCategory: root._id }).sort({ createdAt: -1 }).limit(SHELF).select('_id').lean();
  const counts = new Map(grouped.map((g) => [String(g._id), g.count]));

  return {
    root,
    subcategories: categories
      .filter((c) => String(c.parentCategory) === String(root._id) && counts.get(String(c._id)))
      .map((c) => ({ id: String(c._id), name: c.name, count: counts.get(String(c._id)) })),
    allIds: newest.map((p) => String(p._id)),
    ids: grouped.flatMap((g) => g.ids),
    total: grouped.reduce((sum, g) => sum + g.count, 0),
  };
}

export async function getHomeData(content) {
  await dbConnect();
  const [sales, shelf] = await Promise.all([unitsSold(), categoryShelf(content.categories.category)]);

  const [sold, flagged, newest, marked, viewed, shelfProducts, brands] = await Promise.all([
    find({ _id: { $in: [...sales.keys()] } }).lean(),
    find({ isBestSeller: true }).sort({ clicks: -1, createdAt: -1 }).limit(24).lean(),
    find({}).sort({ createdAt: -1 }).limit(SHELF + SLIDES).lean(),
    find({ isNew: true }).sort({ createdAt: -1 }).limit(SHELF).lean(),
    find({ clicks: { $gt: 0 } }).sort({ clicks: -1, createdAt: -1 }).limit(SHELF * 4).lean(),
    find({ _id: { $in: [...shelf.ids, ...shelf.allIds] } }).sort({ createdAt: -1 }).lean(),
    Brand.find({ isActive: true }).select('name slug logo').lean(),
  ]);

  // Best sold first; equal sales: the more viewed one first.
  const bySales = (list) => [...list].sort((a, b) => (sales.get(String(b._id)) || 0) - (sales.get(String(a._id)) || 0) || (b.clicks || 0) - (a.clicks || 0));
  const unique = (list) => [...new Map(list.map((p) => [String(p._id), p])).values()];

  const slides = unique([...bySales(sold), ...flagged, ...newest]).slice(0, SLIDES);

  // Stock and sizes are looked up once for every product the page might use.
  const everyProduct = unique([...slides, ...sold, ...flagged, ...viewed, ...marked, ...newest, ...shelfProducts]);
  const withStock = new Map((await attachVariantsAndStock(everyProduct)).map((p) => [String(p._id), toCard(p)]));
  const cards = (list) => list.map((p) => withStock.get(String(p._id)));
  const inStock = (p) => withStock.get(String(p._id)).sizes.some((s) => s.quantity > 0);

  // Both rows always show SHELF products while the shop has that many, so a tick that was
  // forgotten in Products never leaves a row empty. A sold-out product is not used just to fill.
  // Best sellers: what really sold, then those ticked "Best Seller", then the most viewed.
  const bestSellers = unique([...bySales(sold), ...flagged, ...viewed.filter(inStock), ...newest.filter(inStock), ...newest]).slice(0, SHELF);
  // New arrivals: those ticked "New Arrival", newest upload first; the newest of the rest fill up.
  const arrivals = unique([...marked, ...newest.filter(inStock), ...newest]).slice(0, SHELF);

  return {
    slides: cards(slides),
    newArrivals: cards(arrivals),
    bestSellers: cards(bestSellers),
    categoryShelf: {
      rootName: shelf.root?.name || '',
      rootSlug: shelf.root?.slug || '',
      subcategories: shelf.subcategories,
      total: shelf.total,
      allIds: shelf.allIds,
      products: cards(shelfProducts),
    },
    brands: brands.map((b) => ({ id: String(b._id), slug: b.slug, name: b.name, logo: b.logo || '' })),
    // The same list the blog pages show, so every card opens.
    articles: blogPosts
      .filter((post) => post.status === 'Published')
      .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
      .slice(0, 4)
      .map(({ id, slug, title, category, coverImage, publishedAt }) => ({ id: id || slug, slug, title, category, coverImage: coverImage || '', publishedAt })),
  };
}
