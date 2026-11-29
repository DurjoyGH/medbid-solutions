// pages/api/cart/index.js
import dbConnect from '@/lib/mongodb';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import Brand from '@/models/Brand';
import { requireCustomer } from '@/lib/auth/rbac';
import { isQuantity } from '@/utils/quantity';

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;
  await dbConnect();

  if (req.method === 'GET') {
    const cart = await Cart.findOne({ user: session.user.id })
      .populate({ path: 'items.product', select: 'name slug images brand status price salePrice', populate: { path: 'brand', select: 'name' } })
      .lean();

    const formattedItems = (cart?.items || []).map((item) => {
      if (item.product) {
        if (item.product.price != null) item.product.price = parseFloat(item.product.price.toString());
        if (item.product.salePrice != null) item.product.salePrice = parseFloat(item.product.salePrice.toString());
        if (item.product.images && Array.isArray(item.product.images)) {
          item.product.images = item.product.images.map(img => typeof img === 'object' ? img.url : img);
        }
      }
      if (item.unitPriceSnapshot != null) item.unitPriceSnapshot = parseFloat(item.unitPriceSnapshot.toString());
      return item;
    });

    return res.status(200).json({ items: formattedItems });
  }

  if (req.method === 'POST') {
    const { productId, quantity = 1, size, color } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required.' });
    if (!isQuantity(quantity)) return res.status(400).json({ error: 'Quantity must be a whole number of at least 1.' });

    const rawSize = typeof size === 'string' ? size.trim() : size;
    const searchSize = (rawSize === 'No Size' || !rawSize) ? null : rawSize;

    const product = await Product.findById(productId);
    if (!product || product.status !== 'Active') return res.status(404).json({ error: 'Product not available.' });

    let variant = null;
    if (searchSize) {
      variant = await ProductVariant.findOne({ product: productId, size: searchSize });
    }
    if (!variant) {
      variant = await ProductVariant.findOne({ product: productId, size: { $in: [null, 'No Size', ''] } });
    }
    if (!variant) {
      const allVariants = await ProductVariant.find({ product: productId });
      if (allVariants.length === 1) {
        variant = allVariants[0];
      }
    }
    if (!variant) return res.status(404).json({ error: searchSize ? 'Selected size is not available for this product.' : 'Product is not available.' });

    const inventory = await Inventory.findOne({ variant: variant._id });
    if (!inventory || inventory.availableQuantity < 1) return res.status(409).json({ error: 'This item is out of stock.' });

    const cart = await getOrCreateCart(session.user.id);
    const existingLine = cart.items.find((i) => i.variant.toString() === variant._id.toString() && i.colorSnapshot === (color || ''));

    if (existingLine) {
      const newQty = existingLine.quantity + Number(quantity);
      if (newQty > inventory.availableQuantity) return res.status(409).json({ error: `Only ${inventory.availableQuantity} left in stock.` });
      existingLine.quantity = newQty;
    } else {
      if (Number(quantity) > inventory.availableQuantity) return res.status(409).json({ error: `Only ${inventory.availableQuantity} left in stock.` });
      cart.items.push({
        product: product._id, variant: variant._id, sku: variant.sku, quantity: Number(quantity),
        unitPriceSnapshot: product.salePrice ?? product.price, colorSnapshot: color || '', sizeSnapshot: searchSize || 'No Size',
      });
    }

    await cart.save();
    return res.status(200).json({ success: true });
  }

  if (req.method === 'PUT') {
    const { itemId, quantity } = req.body;
    if (!itemId || quantity == null) return res.status(400).json({ error: 'itemId and quantity are required.' });
    if (!isQuantity(quantity)) return res.status(400).json({ error: 'Quantity must be a whole number of at least 1.' });

    const cart = await Cart.findOne({ user: session.user.id });
    const line = cart?.items.id(itemId);
    if (!line) return res.status(404).json({ error: 'Cart item not found.' });

    const inventory = await Inventory.findOne({ variant: line.variant });
    if (inventory && quantity > inventory.availableQuantity) return res.status(409).json({ error: `Only ${inventory.availableQuantity} left in stock.` });

    line.quantity = Number(quantity);
    await cart.save();
    return res.status(200).json({ success: true });
  }

  if (req.method === 'DELETE') {
    const { itemId } = req.body;
    const cart = await Cart.findOne({ user: session.user.id });
    if (cart) {
      cart.items.pull({ _id: itemId });
      await cart.save();
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
