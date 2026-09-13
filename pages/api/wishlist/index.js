// pages/api/wishlist/index.js
import dbConnect from '@/lib/mongodb';
import Wishlist from '@/models/Wishlist';
import Brand from '@/models/Brand';
import { requireCustomer } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;
  await dbConnect();

  if (req.method === 'GET') {
    const wishlist = await Wishlist.findOne({ user: session.user.id })
      .populate({ path: 'items.product', populate: [{ path: 'brand', select: 'name' }] })
      .lean();
      
    const formattedItems = (wishlist?.items || []).map((i) => {
      if (i.product) {
        if (i.product.price != null) i.product.price = parseFloat(i.product.price.toString());
        if (i.product.salePrice != null) i.product.salePrice = parseFloat(i.product.salePrice.toString());
        if (i.product.images && Array.isArray(i.product.images)) {
          i.product.images = i.product.images.map(img => typeof img === 'object' ? img.url : img);
        }
      }
      return i.product;
    }).filter(Boolean);

    return res.status(200).json({ items: formattedItems });
  }

  if (req.method === 'POST') {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required.' });

    let wishlist = await Wishlist.findOne({ user: session.user.id });
    if (!wishlist) wishlist = await Wishlist.create({ user: session.user.id, items: [] });

    const exists = wishlist.items.some((i) => i.product.toString() === productId);
    wishlist.items = exists
      ? wishlist.items.filter((i) => i.product.toString() !== productId)
      : [...wishlist.items, { product: productId, variant: null }];

    await wishlist.save();
    return res.status(200).json({ success: true, added: !exists });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
