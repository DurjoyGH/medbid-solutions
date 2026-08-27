// pages/api/products/index.js

import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Collection from '@/models/Collection';
import Schedule from '@/models/Schedule';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  await dbConnect();

  // Trigger scheduled product updates automatically
  try {
    const now = new Date();
    const schedules = await Schedule.find({ status: 'Scheduled' });
    for (const schedule of schedules) {
      if (!schedule.launchDate || !schedule.launchTime) continue;
      const launchDateTime = new Date(`${schedule.launchDate}T${schedule.launchTime}`);
      if (now >= launchDateTime) {
        if (schedule.products && schedule.products.length > 0) {
          await Product.updateMany(
            { _id: { $in: schedule.products } },
            { status: 'Active' }
          );
        }
        schedule.status = 'Active';
        await schedule.save();
      }
    }
  } catch (err) {
    console.error("Schedule check failed:", err);
  }

  const { category, collection, type, color, size, priceMin, priceMax, sort } = req.query;

  // Active, Coming Soon, and Sold Out products are visible on the public shop.
  const filter = { status: { $in: ['Active', 'Coming Soon', 'Sold Out'] } };

  // Category filter — match by category slug
  if (category) {
    const cat = await Category.findOne({ slug: category }).lean();
    // Unrecognised slug → return empty result set
    filter.category = cat ? cat._id : null;
  }

  // Collection filter — match by collection slug
  if (collection) {
    const col = await Collection.findOne({ slug: collection }).lean();
    filter.collection = col ? col._id : null;
  }

  // Product type filter (e.g. "Shirt", "Hoodie")
  if (type) {
    const types = Array.isArray(type) ? type : [type];
    filter.type = { $in: types };
  }

  // Color filter
  if (color) {
    const colors = Array.isArray(color) ? color : [color];
    filter.colors = { $in: colors };
  }

  // Size filter — stored in DB as "Small", "Medium" etc.
  if (size) {
    const sizes = Array.isArray(size) ? size : [size];
    // Match case-insensitively so "small" matches "Small" in DB
    filter.sizes = {
      $in: sizes.map((s) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')),
    };
  }

  // Price range filter — applies to effective price (salePrice if set, else price)
  const min = priceMin !== undefined ? Number(priceMin) : null;
  const max = priceMax !== undefined ? Number(priceMax) : null;
  if (min !== null || max !== null) {
    const priceCondition = {
      ...(min !== null && { $gte: min }),
      ...(max !== null && { $lte: max }),
    };
    filter.$or = [
      { salePrice: { $ne: null, ...priceCondition } },
      { salePrice: null, price: priceCondition },
    ];
  }

  // Sort
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'price-low-high': { price: 1 },
    'price-high-low': { price: -1 },
    'best-selling': { isBestSeller: -1, createdAt: -1 },
    az: { name: 1 },
    za: { name: -1 },
  };
  const sortQuery = sortMap[sort] ?? { createdAt: -1 };

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .populate('collection', 'name slug')
    .sort(sortQuery)
    .lean();

  return res.status(200).json(products);
}
