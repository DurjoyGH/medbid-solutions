import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Collection from "@/models/Collection";

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { q } = req.query;
  if (!q || q.trim() === '') {
    return res.status(200).json([]);
  }

  try {
    await connectDB();

    // Perform case-insensitive regex search
    const regex = new RegExp(q.trim(), 'i');

    // Find matching categories and collections to cross-reference their IDs
    const matchingCategories = await Category.find({ name: regex }).select('_id');
    const categoryIds = matchingCategories.map(c => c._id);

    const matchingCollections = await Collection.find({ name: regex }).select('_id');
    const collectionIds = matchingCollections.map(c => c._id);

    // Search for active products where the name matches OR the category/collection matches
    const products = await Product.find({
      status: 'Active',
      $or: [
        { name: regex },
        { type: regex },
        { category: { $in: categoryIds } },
        { collection: { $in: collectionIds } }
      ]
    })
      .populate('category', 'name slug')
      .populate('collection', 'name slug')
      .lean();

    res.status(200).json(products);
  } catch (error) {
    console.error('Search API Error:', error);
    res.status(500).json({ error: 'Server error during search' });
  }
}
