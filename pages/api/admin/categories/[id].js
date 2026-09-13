// pages/api/admin/categories/[id].js
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Categories');
  if (!session) return;
  await dbConnect();
  const { id } = req.query;

  const category = await Category.findById(id);
  if (!category) return res.status(404).json({ error: 'Category not found.' });

  if (req.method === 'PUT') {
    const previousValue = { name: category.name, isActive: category.isActive };
    const { name, description, status, displayOrder } = req.body;
    // NOTE: renaming does not cascade to child subcategory slugs
    // ("<parent>-<child>") — a known limitation, not silently broken data;
    // child slugs simply keep referencing the old parent name segment.
    if (name !== undefined) category.name = name.trim();
    if (description !== undefined) category.description = description;
    if (status !== undefined) category.isActive = status !== 'Inactive';
    if (displayOrder !== undefined) category.displayOrder = displayOrder;
    await category.save();

    await AuditLog.create({
      adminUser: session.user.id, action: 'category.updated', targetEntity: 'Category', targetId: category.slug,
      previousValue, newValue: { name: category.name, isActive: category.isActive },
    });

    return res.status(200).json(category);
  }

  if (req.method === 'DELETE') {
    const isTopLevel = !category.parentCategory;

    if (isTopLevel) {
      const childCount = await Category.countDocuments({ parentCategory: category._id });
      if (childCount > 0) {
        return res.status(409).json({ error: `This category has ${childCount} subcategories. Delete them first.` });
      }
    }

    const productCountField = isTopLevel ? 'rootCategory' : 'category';
    const productCount = await Product.countDocuments({ [productCountField]: category._id, status: { $ne: 'Archived' } });
    if (productCount > 0) {
      return res.status(409).json({ error: `${productCount} product(s) still use this category. Reassign them first.` });
    }

    await category.deleteOne();
    await AuditLog.create({
      adminUser: session.user.id,
      action: isTopLevel ? 'category.deleted' : 'subcategory.deleted',
      targetEntity: 'Category', targetId: category.slug, previousValue: { name: category.name }, newValue: null,
    });

    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}