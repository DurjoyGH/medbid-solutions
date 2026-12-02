// lib/services/productService.js
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import Order from '@/models/Order';
import { getSettings } from '@/lib/settings/server';

export function computeStockStatus(totalQty, threshold = 15) {
  if (totalQty === 0) return 'out-of-stock';
  if (totalQty <= threshold) return 'low-stock';
  return 'in-stock';
}

// `type` and `color`/`size` query params carry the exact human-readable
// strings already baked into the live Navbar/Shop URLs (e.g. type=Audio) —
// resolved here against real Category names / ProductVariant sizes so no
// frontend URL had to change when the schema moved to real references.
export async function buildPublicFilterQuery({ category, type, brand, color, size, minPrice, maxPrice, deals, q } = {}) {
  await dbConnect();
  const match = { status: 'Active' };

  if (category) {
    const rootCat = await Category.findOne({ slug: category, parentCategory: null });
    match.rootCategory = rootCat ? rootCat._id : null;
  }

  if (type) {
    const types = Array.isArray(type) ? type : [type];
    const leafCats = await Category.find({ name: { $in: types }, parentCategory: { $ne: null } });
    match.category = { $in: leafCats.map((c) => c._id) };
  }

  if (brand) {
    const brands = Array.isArray(brand) ? brand : [brand];
    const brandDocs = await Brand.find({ slug: { $in: brands } });
    match.brand = { $in: brandDocs.map((b) => b._id) };
  }

  if (color) {
    match.colors = { $in: Array.isArray(color) ? color : [color] };
  }

  if (size) {
    const sizes = Array.isArray(size) ? size : [size];
    const variantProductIds = await ProductVariant.find({ size: { $in: sizes } }).distinct('product');
    match._id = { $in: variantProductIds };
  }

  if (deals === 'true' || deals === true) {
    match.salePrice = { $ne: null };
  }

  if (minPrice || maxPrice) {
    match.price = {};
    if (minPrice) match.price.$gte = Number(minPrice);
    if (maxPrice) match.price.$lte = Number(maxPrice);
  }

  if (typeof q === 'string' && q) {
    match.$text = { $search: q };
  }

  return match;
}

export async function attachVariantsAndStock(products) {
  const productIds = products.map((p) => p._id);
  const variants = await ProductVariant.find({ product: { $in: productIds } }).lean();
  const inventories = await Inventory.find({ variant: { $in: variants.map((v) => v._id) } }).lean();
  const invByVariant = Object.fromEntries(inventories.map((i) => [i.variant.toString(), i]));
  const { lowStockThreshold } = (await getSettings()).ordersShipping;

  const sizesByProduct = {};
  for (const v of variants) {
    const pid = v.product.toString();
    (sizesByProduct[pid] ||= []).push({ size: v.size, quantity: invByVariant[v._id.toString()]?.availableQuantity ?? 0 });
  }

  return products.map((p) => {
    const sizes = sizesByProduct[p._id.toString()] || [];
    const totalQty = sizes.reduce((s, x) => s + x.quantity, 0);
    const price = p.price?.toString ? parseFloat(p.price.toString()) : p.price;
    const salePrice = p.salePrice?.toString ? parseFloat(p.salePrice.toString()) : p.salePrice;
    return { ...p, id: p._id.toString(), price, salePrice, sizes, stock: computeStockStatus(totalQty, lowStockThreshold), images: p.images.map((img) => img.url) };
  });
}

const SORT_MAP = {
  'best-selling': { isBestSeller: -1, createdAt: -1 },
  'newest': { createdAt: -1 },
  'oldest': { createdAt: 1 },
  'price-low-high': { price: 1 },
  'price-high-low': { price: -1 },
  'az': { name: 1 },
  'za': { name: -1 },
  'deals': { salePrice: -1 },
  'most-relevant': { createdAt: -1 },
};

export async function listProducts({ filters = {}, sort = 'most-relevant', page = 1, limit = 12 } = {}) {
  await dbConnect();
  const match = await buildPublicFilterQuery(filters);
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(match)
      .populate('rootCategory', 'name slug')
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort(SORT_MAP[sort] || SORT_MAP['most-relevant']).skip(skip).limit(limit).lean(),
    Product.countDocuments(match),
  ]);

  return { products: await attachVariantsAndStock(products), total, page: Number(page), totalPages: Math.max(Math.ceil(total / limit), 1) };
}

export async function getProductBySlug(slug, { trackClick = true } = {}) {
  await dbConnect();
  const product = await Product.findOne({ slug, status: 'Active' })
    .populate('category', 'name slug')
    .populate({ path: 'rootCategory', select: 'name slug' })
    .populate('brand', 'name slug')
    .lean();
  if (!product) return null;

  const [shaped] = await attachVariantsAndStock([product]);
  if (trackClick) await Product.updateOne({ _id: product._id }, { $inc: { clicks: 1 } });

  return { ...shaped, rootCategory: product.rootCategory }; // keep populated {name,slug} for breadcrumb
}

// "Frequently Bought Together", best matches first, up to `limit`:
//   1. products that really were in the same orders as this one (most orders first),
//   2. products of the same type, then of the same category,
// each of 2 ordered by units sold, then views. Only products a shopper can buy now (Active and in
// stock) are offered.
export async function getRelatedProducts(product, limit = 8) {
  await dbConnect();
  const self = new mongoose.Types.ObjectId(String(product._id || product.id));
  const typeId = product.category?._id || product.category;
  const rootCategoryId = product.rootCategory?._id || product.rootCategory;
  const SOLD = { status: { $nin: ['pending_payment', 'cancelled', 'returned'] } };

  const [together, sales] = await Promise.all([
    Order.aggregate([
      { $match: { ...SOLD, 'items.product': self } },
      { $unwind: '$items' },
      { $match: { 'items.product': { $ne: self } } },
      // One order counts once, however many of the product it held.
      { $group: { _id: { product: '$items.product', order: '$_id' } } },
      { $group: { _id: '$_id.product', orders: { $sum: 1 } } },
      { $sort: { orders: -1, _id: 1 } },
      { $limit: 30 },
    ]),
    Order.aggregate([{ $match: SOLD }, { $unwind: '$items' }, { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } }]),
  ]);
  const ordersTogether = new Map(together.map((row) => [String(row._id), row.orders]));
  const units = new Map(sales.map((row) => [String(row._id), row.units]));

  const find = (query) =>
    Product.find({ status: 'Active', ...query, _id: { $ne: self, ...query._id } })
      .populate('rootCategory', 'name slug').populate('category', 'name slug').populate('brand', 'name slug').lean();
  const [bought, similar] = await Promise.all([
    together.length ? find({ _id: { $in: together.map((row) => row._id) } }) : [],
    rootCategoryId ? find({ rootCategory: rootCategoryId }).sort({ clicks: -1, createdAt: -1 }).limit(100) : [],
  ]);

  const popular = (a, b) => (units.get(String(b._id)) || 0) - (units.get(String(a._id)) || 0) || (b.clicks || 0) - (a.clicks || 0);
  const sameType = (p) => String(p.category?._id || p.category) === String(typeId);
  const ranked = [
    ...bought.sort((a, b) => ordersTogether.get(String(b._id)) - ordersTogether.get(String(a._id)) || popular(a, b)),
    ...similar.filter(sameType).sort(popular),
    ...similar.filter((p) => !sameType(p)).sort(popular),
  ];
  const unique = [...new Map(ranked.map((p) => [String(p._id), p])).values()];

  const withStock = await attachVariantsAndStock(unique.slice(0, limit * 3));
  return withStock.filter((p) => (p.sizes || []).some((s) => s.quantity > 0)).slice(0, limit);
}

// Ranked by units on orders that actually went through. If fewer than `limit`
// products have sales yet, flagged best sellers (then newest) fill the rest.
export async function getTopSellingProducts(limit = 5) {
  await dbConnect();
  const sales = await Order.aggregate([
    { $match: { status: { $nin: ['pending_payment', 'cancelled', 'returned'] } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } },
    { $sort: { units: -1, _id: 1 } },
  ]);

  const find = (query) => Product.find({ status: 'Active', ...query }).populate('brand').populate('category');

  const sold = await find({ _id: { $in: sales.map((s) => s._id) } }).lean();
  const soldById = new Map(sold.map((p) => [p._id.toString(), p]));
  const top = sales.map((s) => soldById.get(String(s._id))).filter(Boolean).slice(0, limit);

  if (top.length < limit) {
    const fillers = await find({ _id: { $nin: top.map((p) => p._id) } })
      .sort({ isBestSeller: -1, createdAt: -1 })
      .limit(limit - top.length)
      .lean();
    top.push(...fillers);
  }

  return attachVariantsAndStock(top);
}
