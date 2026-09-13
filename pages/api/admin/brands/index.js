// pages/api/admin/brands/index.js
import dbConnect from '@/lib/mongodb';
import Brand from '@/models/Brand';
import Product from '@/models/Product';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { slugify } from '@/lib/utils/slugify';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Brands');
  if (!session) return;
  await dbConnect();

  if (req.method === 'GET') {
    const brands = await Brand.find().sort({ name: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { status: { $ne: 'Archived' } } },
      { $group: { _id: '$brand', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
    return res.status(200).json(brands.map((b) => ({ ...b, productCount: countMap[b._id.toString()] || 0 })));
  }

  if (req.method === 'POST') {
    const { name, description, logo, status } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Brand name is required.' });

    const slug = slugify(name);
    if (await Brand.findOne({ $or: [{ slug }, { name: name.trim() }] })) {
      return res.status(409).json({ error: 'A brand with this name already exists.' });
    }

    const brand = await Brand.create({ name: name.trim(), slug, description: description || '', logo: logo || '', isActive: status !== 'Inactive' });

    await AuditLog.create({ adminUser: session.user.id, action: 'brand.created', targetEntity: 'Brand', targetId: brand.slug, previousValue: null, newValue: { name: brand.name } });

    return res.status(201).json(brand);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
