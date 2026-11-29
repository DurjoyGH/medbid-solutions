// pages/api/products/[slug]/reviews.js — anyone may review a product, with or
// without an account. ("slug" here is the product's id.) A review by a customer
// who ordered the product is marked as a verified purchase. Staff can hide any.
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Review from '@/models/Review';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { getAuthSession } from '@/lib/auth/rbac';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';
import { REVIEW_NAME_MAX, REVIEW_TEXT_MAX } from '@/constants/reviews';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { slug: productId } = req.query;
  const { rating, text, name, website } = req.body || {};
  const fail = (status, message, field) => res.status(status).json({ message, field });

  // "website" is a field people never see; only form-filling programs use it.
  if (website) return res.status(201).json({ message: 'Thank you for your review.' });

  await dbConnect();
  try {
    const session = await getAuthSession(req, res);
    const customerId = session?.user?.accountType === 'customer' ? session.user.id : null;

    const stars = Number(rating);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return fail(400, 'Choose a rating from 1 to 5 stars.', 'rating');
    const reviewText = typeof text === 'string' ? text.trim() : '';
    if (!reviewText) return fail(400, 'Write a few words about the product.', 'text');
    if (reviewText.length > REVIEW_TEXT_MAX) return fail(400, `Keep the review under ${REVIEW_TEXT_MAX} characters.`, 'text');
    const guestName = !customerId && typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
    if (!customerId && (guestName.length < 2 || guestName.length > REVIEW_NAME_MAX)) return fail(400, `Enter your name (2 to ${REVIEW_NAME_MAX} characters).`, 'name');

    if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId, status: 'Active' }))) {
      return fail(404, 'This product is no longer available.');
    }

    // Without sign-in, limits are what keep one person from filling the page.
    const ip = clientIp(req);
    const writer = customerId || ip;
    if (!(await allowRequest(res, [['reviewPerIp', ip], ['reviewPerProduct', writer && `${productId} ${writer}`]]))) return;

    const order = customerId ? await Order.findOne({ user: customerId, 'items.product': productId, status: { $ne: 'cancelled' } }).sort({ placedAt: -1 }) : null;

    await Review.create({
      user: customerId,
      guestName,
      product: productId,
      order: order?._id || null,
      rating: stars,
      reviewText,
      status: 'Approved',
    });

    return res.status(201).json({ message: 'Thank you for your review.' });
  } catch (error) {
    console.error('Submit Review Error:', error);
    return fail(500, 'Your review could not be saved. Please try again.');
  }
}
