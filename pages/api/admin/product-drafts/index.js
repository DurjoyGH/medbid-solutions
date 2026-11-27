// Lists the signed-in admin's unfinished products.
import dbConnect from '@/lib/mongodb';
import ProductDraft from '@/models/ProductDraft';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;

  await dbConnect();
  const drafts = await ProductDraft.find({ admin: session.user.id }).sort({ updatedAt: -1 }).limit(20).lean();
  return res.status(200).json(drafts.map(({ key, data, step, updatedAt }) => ({ key, data, step, updatedAt })));
}
