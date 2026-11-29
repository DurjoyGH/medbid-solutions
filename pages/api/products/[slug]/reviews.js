// pages/api/products/[slug]/reviews.js — a signed-in customer reviews a product.
// ("slug" here is the product's id.) Buying it is not required; a review by a
// customer who ordered it is marked as a verified purchase. Staff can hide any.
// Reading reviews needs no account.
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Review from '@/models/Review';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { requireCustomer } from '@/lib/auth/rbac';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';
import { REVIEW_TEXT_MAX } from '@/constants/reviews';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const session = await requireCustomer(req, res);
  if (!session) return;

  const { slug: productId } = req.query;
  const { rating, text } = req.body || {};
  const fail = (status, message, field) => res.status(status).json({ message, field });

  try {
    const stars = Number(rating);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return fail(400, 'Choose a rating from 1 to 5 stars.', 'rating');
    const reviewText = typeof text === 'string' ? text.trim() : '';
    if (!reviewText) return fail(400, 'Write a few words about the product.', 'text');
    if (reviewText.length > REVIEW_TEXT_MAX) return fail(400, `Keep the review under ${REVIEW_TEXT_MAX} characters.`, 'text');

    await dbConnect();
    if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId, status: 'Active' }))) {
      return fail(404, 'This product is no longer available.');
    }

    const customerId = session.user.id;
    if (!(await allowRequest(res, [['reviewPerIp', clientIp(req)], ['reviewPerProduct', `${productId} ${customerId}`]]))) return;

    const order = await Order.findOne({ user: customerId, 'items.product': productId, status: { $ne: 'cancelled' } }).sort({ placedAt: -1 });

    await Review.create({ user: customerId, product: productId, order: order?._id || null, rating: stars, reviewText, status: 'Approved' });

    return res.status(201).json({ message: 'Thank you for your review.' });
  } catch (error) {
    console.error('Submit Review Error:', error);
    return fail(500, 'Your review could not be saved. Please try again.');
  }
}
