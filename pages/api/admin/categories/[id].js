// Edits (PUT) or removes (DELETE) one category or subcategory. The web address never changes.
import Category from '@/models/Category';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseCategoryInput } from '@/lib/catalog/schema';
import { findCategory, nameTaken, productsUsing, toCategory } from '@/lib/catalog/server';

const summary = (category) => ({ name: category.name, isActive: category.isActive !== false });

export default adminRoute('Categories', {
  async PUT(req, res, session) {
    const before = await findCategory(req.query.id);
    const { values, errors } = parseCategoryInput(req.body);
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
    const level = { parentCategory: before.parentCategory || null };
    if (values.name !== before.name && (await nameTaken(Category, values.name, level, before._id))) {
      throw new HttpError(409, 'Please fix the highlighted fields.', { name: `A ${before.parentCategory ? 'subcategory' : 'category'} with this name already exists${before.parentCategory ? ' here' : ''}.` });
    }

    // The slug is left alone (shop addresses use it), and so is the order (it has its own action).
    const after = await Category.findByIdAndUpdate(before._id, { $set: values }, { new: true, runValidators: true }).lean();
    if (!after) throw new HttpError(404, 'Category not found.');
    await recordAudit(session, 'category.updated', 'Category', after.slug, summary(before), summary(after));
    return res.status(200).json(toCategory(after));
  },

  async DELETE(req, res, session) {
    const category = await findCategory(req.query.id);
    const isTopLevel = !category.parentCategory;

    if (isTopLevel) {
      const children = await Category.countDocuments({ parentCategory: category._id });
      if (children > 0) throw new HttpError(409, `This category has ${children} subcategor${children === 1 ? 'y' : 'ies'}. Remove ${children === 1 ? 'it' : 'them'} first.`);
    }
    // Archived products still point to it, so they count too.
    const used = await productsUsing(isTopLevel ? 'rootCategory' : 'category', category._id);
    if (used > 0) throw new HttpError(409, `${used} product${used === 1 ? ' still uses' : 's still use'} this category (archived ones included). Move them first, or set the category to Inactive.`);

    await Category.deleteOne({ _id: category._id });
    await recordAudit(session, isTopLevel ? 'category.deleted' : 'subcategory.deleted', 'Category', category.slug, summary(category), null);
    return res.status(200).json({ message: 'Removed.' });
  },
});
