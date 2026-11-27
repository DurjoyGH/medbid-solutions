// Checks a product before it is saved, so the wizard can stop on the right step.
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import { requireAdmin } from '@/lib/auth/rbac';
import { validateProduct } from '@/lib/products/validation';
import { findProductConflicts } from '@/lib/products/conflicts';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;

  try {
    await dbConnect();
    const { id, ...values } = req.body || {};

    const product = id ? await Product.findById(id).select('sku').lean() : null;
    if (id && !product) return res.status(404).json({ error: 'Product not found.' });

    const errors = { ...validateProduct(values), ...(await findProductConflicts(values, product)) };
    return res.status(200).json({ errors });
  } catch (err) {
    console.error('Product validation failed:', err);
    return res.status(500).json({ error: 'Could not check the product. Please try again.' });
  }
}
