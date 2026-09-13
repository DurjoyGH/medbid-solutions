// pages/api/admin/brands/[id].js
import dbConnect from '@/lib/mongodb';
import Brand from '@/models/Brand';
import Product from '@/models/Product';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Brands');
  if (!session) return;
  await dbConnect();
  const { id } = req.query;

  const brand = await Brand.findById(id);
  if (!brand) return res.status(404).json({ error: 'Brand not found.' });

  if (req.method === 'PUT') {
    const previousValue = { name: brand.name, isActive: brand.isActive };
    const { description, logo, status } = req.body;
    // Name/slug are intentionally not editable here — every product's
    // brand reference and every /shop?brand=slug URL depends on the slug
    // staying stable; a rename needs a deliberate migration, not a PUT.
    if (description !== undefined) brand.description = description;
    if (logo !== undefined) brand.logo = logo;
    if (status !== undefined) brand.isActive = status !== 'Inactive';
    await brand.save();

    await AuditLog.create({ adminUser: session.user.id, action: 'brand.updated', targetEntity: 'Brand', targetId: brand.slug, previousValue, newValue: { name: brand.name, isActive: brand.isActive } });

    return res.status(200).json(brand);
  }

  if (req.method === 'DELETE') {
    const productCount = await Product.countDocuments({ brand: brand._id, status: { $ne: 'Archived' } });
    if (productCount > 0) return res.status(409).json({ error: `${productCount} product(s) still use this brand. Reassign them first.` });

    await brand.deleteOne();
    await AuditLog.create({ adminUser: session.user.id, action: 'brand.deleted', targetEntity: 'Brand', targetId: brand.slug, previousValue: { name: brand.name }, newValue: null });

    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
