import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { escapeRegex } from '@/utils/escapeRegex';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { q } = req.query;
  if (typeof q !== 'string' || !q.trim()) {
    return res.status(200).json([]);
  }

  try {
    await connectDB();

    // Perform case-insensitive regex search
    const regex = new RegExp(escapeRegex(q.trim().slice(0, 100)), 'i');

    // Find matching categories to cross-reference their IDs
    const matchingCategories = await Category.find({ name: regex }).select('_id');
    const categoryIds = matchingCategories.map(c => c._id);

    // Search for active products where the name matches OR the category matches
    const products = await Product.find({
      status: 'Active',
      $or: [
        { name: regex },
        { type: regex },
        { category: { $in: categoryIds } },
        { rootCategory: { $in: categoryIds } }
      ]
    })
      .populate('category', 'name slug')
      .populate('rootCategory', 'name slug')
      .limit(50) // a search box needs the best few, not the whole catalogue
      .lean();

    res.status(200).json(products);
  } catch (error) {
    console.error('Search API Error:', error);
    res.status(500).json({ error: 'Server error during search' });
  }
}
