// Emails a product to customers subscribed to "New Arrivals".
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import '@/models/Brand'; // registered for the populate below
import '@/models/Category';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { sendNewArrivalEmail } from '@/lib/email/emails';
import { announce } from '@/lib/notifications/campaigns';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;

  try {
    await dbConnect();
    const { id } = req.query;

    const result = await announce({
      Model: Product,
      id,
      filter: { status: 'Active' },
      populate: [
        { path: 'brand', select: 'name' },
        { path: 'category', select: 'name' },
      ],
      category: 'newArrivals',
      send: sendNewArrivalEmail,
      ineligible: (product) =>
        product.status !== 'Active' || !product.isNew ? 'Only active products marked "New Arrival" can be announced.' : null,
    });

    if (result.status === 202) {
      await AuditLog.create({
        adminUser: session.user.id, action: 'product.announced', targetEntity: 'Product', targetId: id,
        previousValue: null, newValue: { recipients: result.body.recipients },
      });
    }
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Product announcement failed:', err);
    return res.status(500).json({ error: 'Could not send the announcement.' });
  }
}
