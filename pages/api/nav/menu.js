// pages/api/nav/menu.js
import dbConnect from '@/lib/dbConnect';
import Category from '@/models/Category';
import Brand from '@/models/Brand';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  try {
    await dbConnect();
    const [allCategories, brands] = await Promise.all([
      Category.find({ isActive: true }).select('name slug parentCategory displayOrder').lean(),
      Brand.find({ isActive: true }).select('name slug').lean()
    ]);

    // Build category tree in JS since there's no virtual
    const rootCats = allCategories.filter(c => !c.parentCategory).sort((a, b) => a.displayOrder - b.displayOrder);
    const subCats = allCategories.filter(c => c.parentCategory);

    const categories = rootCats.map(root => ({
      _id: root._id,
      name: root.name,
      slug: root.slug,
      subcategories: subCats
        .filter(sub => String(sub.parentCategory) === String(root._id))
        .sort((a, b) => a.displayOrder - b.displayOrder)
    }));

    return res.status(200).json({ categories, brands });
  } catch (error) {
    console.error('Failed to fetch nav menu data:', error);
    return res.status(500).json({ error: 'Failed to fetch menu data' });
  }
}
