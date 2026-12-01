// The category tree (GET), read by the product form and the bulk import as well.
// POST creates a category, or a subcategory when `parentCategoryId` is given.
import mongoose from 'mongoose';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { adminRoute, HttpError, requirePermission } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseCategoryInput, slugOf } from '@/lib/catalog/schema';
import { nameTaken, notArchived, toCategory } from '@/lib/catalog/server';

const counts = (field) =>
  Product.aggregate([{ $match: notArchived }, { $group: { _id: `$${field}`, n: { $sum: 1 } } }]).then((rows) => new Map(rows.map((r) => [String(r._id), r.n])));

export default adminRoute(['Categories', 'Products', 'Bulk Import'], {
  async GET(req, res) {
    const [all, rootCounts, leafCounts] = await Promise.all([Category.find().sort({ displayOrder: 1, _id: 1 }).lean(), counts('rootCategory'), counts('category')]);
    const roots = all.filter((c) => !c.parentCategory);
    return res.status(200).json(
      roots.map((root) => ({
        ...toCategory(root, rootCounts.get(String(root._id)) || 0),
        subcategories: all.filter((c) => String(c.parentCategory) === String(root._id)).map((sub) => toCategory(sub, leafCounts.get(String(sub._id)) || 0)),
      }))
    );
  },

  async POST(req, res, session) {
    requirePermission(session, 'Categories');
    const { values, errors } = parseCategoryInput(req.body);
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

    const parentId = req.body.parentCategoryId;
    let parent = null;
    if (parentId != null && parentId !== '') {
      parent = typeof parentId === 'string' && mongoose.isValidObjectId(parentId) ? await Category.findById(parentId).lean() : null;
      if (!parent) throw new HttpError(400, 'The parent category was not found.');
      if (parent.parentCategory) throw new HttpError(400, 'A subcategory cannot have subcategories of its own.');
    }

    const level = { parentCategory: parent ? parent._id : null };
    const slug = parent ? `${parent.slug}-${slugOf(values.name)}` : slugOf(values.name);
    if ((await nameTaken(Category, values.name, level)) || (await Category.exists({ slug }))) {
      throw new HttpError(409, 'Please fix the highlighted fields.', { name: `A ${parent ? 'subcategory' : 'category'} with this name already exists${parent ? ' here' : ''}.` });
    }

    const last = await Category.findOne(level).sort({ displayOrder: -1 }).select('displayOrder').lean();
    try {
      const category = await Category.create({ ...values, slug, parentCategory: level.parentCategory, displayOrder: last ? last.displayOrder + 1 : 0 });
      await recordAudit(session, parent ? 'subcategory.created' : 'category.created', 'Category', category.slug, null, { name: category.name, isActive: category.isActive });
      return res.status(201).json(toCategory(category.toObject()));
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'This name is already used.' });
      throw err;
    }
  },
});
