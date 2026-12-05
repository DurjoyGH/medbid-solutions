// pages/api/products/index.js
import { listProducts } from '@/lib/services/productService';

// The filter list asks for up to 500 at once; nothing in the shop asks for more.
// Without a cap, one request could make the server load every product.
const MAX_LIMIT = 500;
const whole = (value, fallback, max) => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : fallback;
};

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { category, type, brand, color, size, minPrice, maxPrice, deals, sort, page, limit, q } = req.query;
    const result = await listProducts({
      filters: { category, type, brand, color, size, minPrice, maxPrice, deals, q },
      sort: sort || 'most-relevant',
      page: whole(page, 1, 100000),
      limit: whole(limit, 12, MAX_LIMIT),
    });
    return res.status(200).json(result);
  } catch (err) {
    console.error('GET /api/products failed:', err);
    return res.status(500).json({ error: 'Failed to load products.' });
  }
}
