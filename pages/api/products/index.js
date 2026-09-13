// pages/api/products/index.js
import { listProducts } from '@/lib/services/productService';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { category, type, brand, color, size, minPrice, maxPrice, deals, sort, page, limit, q } = req.query;
    const result = await listProducts({
      filters: { category, type, brand, color, size, minPrice, maxPrice, deals, q },
      sort: sort || 'most-relevant',
      page: Number(page) || 1,
      limit: Number(limit) || 12,
    });
    return res.status(200).json(result);
  } catch (err) {
    console.error('GET /api/products failed:', err);
    return res.status(500).json({ error: 'Failed to load products.' });
  }
}
