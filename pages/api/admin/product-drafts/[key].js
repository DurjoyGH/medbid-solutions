// Saves (PUT) or discards (DELETE) one of the signed-in admin's drafts.
import dbConnect from '@/lib/mongodb';
import ProductDraft from '@/models/ProductDraft';
import { requireAdmin } from '@/lib/auth/rbac';
import { emptyForm } from '@/lib/products/form';

const KEY_PATTERN = /^[a-z0-9-]{8,64}$/i;

export default async function handler(req, res) {
  if (req.method !== 'PUT' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'PUT, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;

  const { key } = req.query;
  if (!KEY_PATTERN.test(key)) return res.status(400).json({ error: 'Invalid draft.' });

  await dbConnect();
  const owned = { admin: session.user.id, key }; // never another admin's draft

  if (req.method === 'DELETE') {
    await ProductDraft.deleteOne(owned);
    return res.status(200).json({ success: true });
  }

  const { data, step } = req.body || {};
  if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Nothing to save.' });

  // Store only fields the form knows about.
  const clean = Object.fromEntries(Object.keys(emptyForm).filter((field) => field in data).map((field) => [field, data[field]]));

  await ProductDraft.updateOne(
    owned,
    { $set: { data: clean, step: Number.isInteger(step) ? step : 1 } },
    { upsert: true }
  );
  return res.status(200).json({ success: true });
}
