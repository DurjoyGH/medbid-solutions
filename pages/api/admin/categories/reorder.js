// Saves a new order for the categories, or for the subcategories of one category:
// POST { orderedIds } with every one of them, in the new order.
import mongoose from 'mongoose';
import Category from '@/models/Category';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';

export default adminRoute('Categories', {
  async POST(req, res, session) {
    const ids = req.body?.orderedIds;
    if (!Array.isArray(ids) || ids.length < 2 || ids.length > 200 || ids.some((id) => typeof id !== 'string' || !mongoose.isValidObjectId(id)) || new Set(ids).size !== ids.length) {
      throw new HttpError(400, 'Send the list of categories in their new order.');
    }

    const found = await Category.find({ _id: { $in: ids } }).select('parentCategory slug').lean();
    if (found.length !== ids.length) throw new HttpError(404, 'One of these categories no longer exists. Reload the page.');
    const parents = new Set(found.map((c) => String(c.parentCategory || '')));
    if (parents.size !== 1) throw new HttpError(400, 'Only categories at the same level can be put in order together.');

    // The whole group at that level must be listed, so no two end up with the same place.
    const level = { parentCategory: found[0].parentCategory || null };
    if ((await Category.countDocuments(level)) !== ids.length) throw new HttpError(409, 'The list changed since you opened it. Reload the page.');

    await Category.bulkWrite(ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { displayOrder: index } } } })));
    await recordAudit(session, 'category.reordered', 'Category', found[0].parentCategory ? String(found[0].parentCategory) : 'top level', null, { count: ids.length });
    return res.status(200).json({ success: true });
  },
});
