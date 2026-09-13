// pages/api/admin/categories/index.js
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { slugify } from '@/lib/utils/slugify';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Categories');
  if (!session) return;
  await dbConnect();

  if (req.method === 'GET') {
    const [topLevel, subcategories] = await Promise.all([
      Category.find({ parentCategory: null }).sort({ displayOrder: 1 }).lean(),
      Category.find({ parentCategory: { $ne: null } }).sort({ displayOrder: 1 }).lean(),
    ]);

    const [rootCounts, leafCounts] = await Promise.all([
      Product.aggregate([{ $match: { status: { $ne: 'Archived' } } }, { $group: { _id: '$rootCategory', count: { $sum: 1 } } }]),
      Product.aggregate([{ $match: { status: { $ne: 'Archived' } } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);
    const rootCountMap = Object.fromEntries(rootCounts.map((c) => [c._id.toString(), c.count]));
    const leafCountMap = Object.fromEntries(leafCounts.map((c) => [c._id.toString(), c.count]));

    const categories = topLevel.map((cat) => ({
      ...cat,
      productCount: rootCountMap[cat._id.toString()] || 0,
      subcategories: subcategories
        .filter((s) => s.parentCategory.toString() === cat._id.toString())
        .map((s) => ({ ...s, productCount: leafCountMap[s._id.toString()] || 0 })),
    }));

    return res.status(200).json(categories);
  }

  if (req.method === 'POST') {
    const { name, description, status, parentCategoryId } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required.' });

    let slug, displayOrder;
    let parentCategory = null;

    if (parentCategoryId) {
      const parent = await Category.findById(parentCategoryId);
      if (!parent) return res.status(400).json({ error: 'Invalid parent category.' });
      parentCategory = parent._id;
      slug = `${parent.slug}-${slugify(name)}`;
      displayOrder = await Category.countDocuments({ parentCategory: parent._id });
    } else {
      slug = slugify(name);
      displayOrder = await Category.countDocuments({ parentCategory: null });
    }

    if (await Category.findOne({ slug })) {
      return res.status(409).json({ error: 'A category with this name already exists at this level.' });
    }

    const category = await Category.create({
      name: name.trim(), slug, description: description || '', parentCategory, displayOrder,
      isActive: status !== 'Inactive',
    });

    await AuditLog.create({
      adminUser: session.user.id,
      action: parentCategory ? 'subcategory.created' : 'category.created',
      targetEntity: 'Category', targetId: category.slug, previousValue: null, newValue: { name: category.name },
    });

    return res.status(201).json(category);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}