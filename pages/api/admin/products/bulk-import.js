// pages/api/admin/products/bulk-import.js
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { slugify } from '@/lib/utils/slugify';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = await requireAdmin(req, res, 'Bulk Import');
  if (!session) return;
  await dbConnect();

  const { categoryId, rows } = req.body;
  if (!categoryId || !Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: 'categoryId and rows[] are required.' });
  }

  const rootCategory = await Category.findById(categoryId);
  if (!rootCategory) return res.status(400).json({ error: 'Invalid category.' });

  const created = [];
  const failed = [];

  for (const [index, row] of rows.entries()) {
    try {
      const leafCategory = await Category.findOne({ name: row.type, parentCategory: rootCategory._id });
      if (!leafCategory) throw new Error(`Type "${row.type}" not found under this category.`);

      const brand = await Brand.findOne({ name: new RegExp(`^${row.brand}$`, 'i') });
      if (!brand) throw new Error(`Brand "${row.brand}" not found.`);

      const slug = slugify(row.name);
      if (await Product.findOne({ $or: [{ slug }, { sku: row.sku }] })) throw new Error('Duplicate slug or SKU.');

      const product = await Product.create({
        name: row.name, slug, sku: row.sku,
        category: leafCategory._id, rootCategory: rootCategory._id, brand: brand._id,
        price: row.price, salePrice: row.salePrice || null,
        shortDescription: row.shortDescription || '', description: row.description || '',
        materials: row.materials || '', colors: row.colors || [],
        care: row.care || [], specifications: row.specifications || [],
        benefits: row.benefits || [], useCases: row.useCases || [],
        status: 'Draft',
      });

      for (const s of row.sizes || []) {
        const variantSku = `${row.sku}-${slugify(s.size).toUpperCase()}`;
        const variant = await ProductVariant.create({ product: product._id, sku: variantSku, size: s.size, color: null });
        await Inventory.create({ variant: variant._id, sku: variantSku, availableQuantity: s.quantity || 0 });
      }

      created.push(product.sku);
    } catch (err) {
      failed.push({ row: index + 1, error: err.message });
    }
  }

  await AuditLog.create({
    adminUser: session.user.id, action: 'product.bulk_imported', targetEntity: 'Product', targetId: `${created.length} products`,
    previousValue: null, newValue: { created: created.length, failed: failed.length },
  });

  return res.status(200).json({ created, failed });
}
