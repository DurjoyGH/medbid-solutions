// pages/api/products/facets.js
// NOTE: fetches distinct values across the *entire* active catalog to build
// filter sidebar options. Fine at current scale; once the catalog grows
// toward the SRS's ~3,000-product target, this should become a proper
// aggregation-based facet count (with per-option product counts) rather
// than distinct() scans — flagging now so it isn't forgotten later.
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Category from '@/models/Category';
import Brand from '@/models/Brand';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  await dbConnect();

  const activeProductIds = await Product.find({ status: 'Active' }).distinct('_id');
  const [categories, subcategories, brands, colors, sizes] = await Promise.all([
    Category.find({ parentCategory: null, isActive: true }).sort({ displayOrder: 1 }).lean(),
    Category.find({ parentCategory: { $ne: null }, isActive: true }).lean(),
    Brand.find({ isActive: true }).sort({ name: 1 }).lean(),
    Product.find({ status: 'Active' }).distinct('colors'),
    ProductVariant.find({ product: { $in: activeProductIds } }).distinct('size'),
  ]);

  return res.status(200).json({
    categories: categories.map((c) => ({ id: c._id, name: c.name, slug: c.slug })),
    subcategories: subcategories.map((c) => ({ id: c._id, name: c.name, parentCategory: c.parentCategory })),
    brands: brands.map((b) => ({ id: b._id, name: b.name, slug: b.slug })),
    colors,
    sizes,
  });
}
