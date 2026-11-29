// pages/api/products/[slug].js
import { getProductBySlug, getRelatedProducts } from '@/lib/services/productService';
import Review from '@/models/Review';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const product = await getProductBySlug(req.query.slug);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const [relatedProducts, reviews] = await Promise.all([
    getRelatedProducts(product, 8),
    Review.find({ product: product.id, status: 'Approved' }).select('rating reviewText createdAt guestName user').populate('user', 'name').sort({ createdAt: -1 }).lean(),
  ]);

  return res.status(200).json({
    product,
    relatedProducts,
    reviews,
    reviewsSummary: { average: product.averageRating, total: product.reviewCount },
  });
}
