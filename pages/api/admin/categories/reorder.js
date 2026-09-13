// pages/api/admin/categories/reorder.js
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = await requireAdmin(req, res, 'Categories');
  if (!session) return;
  await dbConnect();

  const { orderedIds } = req.body;
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds[] is required.' });
  }

  await Promise.all(orderedIds.map((id, index) => Category.updateOne({ _id: id }, { displayOrder: index })));
  return res.status(200).json({ success: true });
}
