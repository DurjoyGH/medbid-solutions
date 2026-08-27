// pages/api/products/[slug].js

import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  const { slug } = req.query;

  await dbConnect();

  const product = await Product.findOne({ slug, status: 'Active' })
    .populate('category', 'name slug')
    .populate('collection', 'name slug')
    .lean();

  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  return res.status(200).json(product);
}
