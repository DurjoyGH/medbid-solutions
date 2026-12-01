// One product: GET (for the edit form), PUT (save the form), DELETE.
// A product that customers have ordered is archived, never removed.
import mongoose from 'mongoose';
import Brand from '@/models/Brand';
import Cart from '@/models/Cart';
import Category from '@/models/Category';
import Inventory from '@/models/Inventory';
import Order from '@/models/Order';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Review from '@/models/Review';
import Wishlist from '@/models/Wishlist';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { cleanProductBody } from '@/lib/products/clean';
import { findProductConflicts } from '@/lib/products/conflicts';
import { syncStock } from '@/lib/products/stock';
import { validateProduct } from '@/lib/products/validation';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';

const FIELDS = ['price', 'salePrice', 'weight', 'description', 'shortDescription', 'materials', 'care', 'specifications', 'benefits', 'useCases',
  'sizeGuide', 'estimatedDelivery', 'shippingNotice', 'returnPolicy', 'colors', 'status', 'isNew', 'isBestSeller'];

const loadProduct = async (id) => {
  const product = typeof id === 'string' && mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
  if (!product) throw new HttpError(404, 'Product not found.');
  return product;
};

const summary = (product) => ({
  name: product.name, status: product.status, price: product.price, salePrice: product.salePrice,
  isNew: product.isNew, isBestSeller: product.isBestSeller, brand: String(product.brand), category: String(product.category),
});

export default adminRoute('Products', {
  async GET(req, res) {
    const product = await loadProduct(req.query.id);
    const variants = await ProductVariant.find({ product: product._id }).lean();
    const inventories = await Inventory.find({ variant: { $in: variants.map((v) => v._id) } }).lean();
    const invByVariant = new Map(inventories.map((i) => [String(i.variant), i]));
    const sizes = variants.map((v) => ({ _id: v._id, size: v.size, quantity: invByVariant.get(String(v._id))?.availableQuantity ?? 0 }));
    return res.status(200).json({ ...product.toObject(), sizes });
  },

  async PUT(req, res, session) {
    const existing = await loadProduct(req.query.id);
    const known = new Set(existing.images.map((image) => image.url));
    const fields = cleanProductBody(req.body, { known });
    const has = (key) => fields[key] !== undefined;

    // Check the result of the update, not just the fields that were sent.
    const merged = {
      name: has('name') ? fields.name : existing.name,
      sku: existing.sku,
      price: has('price') ? fields.price : existing.price,
      salePrice: has('salePrice') ? fields.salePrice : existing.salePrice,
      categoryId: has('categoryId') ? fields.categoryId : existing.category,
      brandId: has('brandId') ? fields.brandId : existing.brand,
      status: has('status') ? fields.status : existing.status,
      sizes: fields.sizes,
    };
    // The address (slug) is not recalculated, so only a changed name can clash.
    const errors = {
      ...validateProduct(merged),
      ...(await findProductConflicts({ ...merged, name: has('name') && fields.name !== existing.name ? fields.name : undefined, categoryId: fields.categoryId, brandId: fields.brandId }, existing)),
    };
    if (Object.keys(errors).length) throw new HttpError(400, Object.values(errors)[0], errors);

    let category = null;
    if (fields.categoryId) {
      category = await Category.findById(fields.categoryId).select('parentCategory').lean();
      if (!category) throw new HttpError(400, 'Invalid category.', { categoryId: 'This category no longer exists.' });
    }
    if (fields.brandId && !(await Brand.exists({ _id: fields.brandId }))) throw new HttpError(400, 'Invalid brand.', { brandId: 'This brand no longer exists.' });

    const before = summary(existing);
    const previousImages = existing.images.map((image) => image.url);
    let product;
    let stockChanges = [];

    const db = await mongoose.startSession();
    try {
      await db.withTransaction(async () => {
        // A fresh copy each time, because the transaction may be tried again.
        product = await Product.findById(existing._id).session(db);
        if (!product) throw new HttpError(404, 'Product not found.');
        if (fields.name !== undefined) product.name = fields.name;
        if (category) {
          product.category = category._id;
          product.rootCategory = category.parentCategory || category._id;
        }
        if (fields.brandId) product.brand = fields.brandId;
        FIELDS.forEach((field) => { if (fields[field] !== undefined) product[field] = fields[field]; });
        if (fields.images) {
          const old = new Map(product.images.map((image) => [image.url, image]));
          // Keep what is known about a photo (its alt text) when it stays.
          product.images = fields.images.map((url, i) => ({ url, altText: old.get(url)?.altText || '', displayOrder: i, variant: old.get(url)?.variant || null }));
        }
        await product.save({ session: db });
        stockChanges = fields.sizes ? await syncStock(product, fields.sizes, { session: db, actorId: session.user.id }) : [];
      });
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Another product already uses this name or size SKU.', { name: 'Another product already uses this name or size SKU.' });
      throw err;
    } finally {
      await db.endSession();
    }

    // A cleanup failure only leaves an unused file behind; the save has happened.
    const kept = new Set(product.images.map((image) => image.url));
    await deleteUnusedImages(previousImages.filter((url) => !kept.has(url))).catch((err) => console.error('Removed photo cleanup failed:', err));

    await recordAudit(session, 'product.updated', 'Product', product.sku, before, { ...summary(product), ...(stockChanges.length ? { stock: stockChanges } : {}) });
    return res.status(200).json(product);
  },

  async DELETE(req, res, session) {
    const product = await loadProduct(req.query.id);

    // Anything that customers have ordered is kept for the order history.
    if (await Order.exists({ 'items.product': product._id })) {
      if (product.status === 'Archived') return res.status(200).json({ success: true, archived: true, message: 'This product is already archived.' });
      const previous = product.status;
      product.status = 'Archived';
      await product.save();
      await recordAudit(session, 'product.archived', 'Product', product.sku, { status: previous }, { status: 'Archived' });
      return res.status(200).json({ success: true, archived: true, message: 'Product has order history — archived instead of deleted.' });
    }

    const images = product.images.map((image) => image.url);
    const db = await mongoose.startSession();
    try {
      await db.withTransaction(async () => {
        const variants = await ProductVariant.find({ product: product._id }).select('_id').session(db);
        await Inventory.deleteMany({ variant: { $in: variants.map((v) => v._id) } }, { session: db });
        await ProductVariant.deleteMany({ product: product._id }, { session: db });
        // Nothing is left pointing at a product that is gone.
        await Cart.updateMany({ 'items.product': product._id }, { $pull: { items: { product: product._id } } }, { session: db });
        await Wishlist.updateMany({ 'items.product': product._id }, { $pull: { items: { product: product._id } } }, { session: db });
        await Review.deleteMany({ product: product._id }, { session: db });
        // Orders were checked above, but one may have been placed since.
        if (await Order.exists({ 'items.product': product._id }).session(db)) throw new HttpError(409, 'This product was just ordered. Try again to archive it.');
        await Product.deleteOne({ _id: product._id }, { session: db });
      });
    } finally {
      await db.endSession();
    }

    await deleteUnusedImages(images).catch((err) => console.error('Removed photo cleanup failed:', err));
    await recordAudit(session, 'product.deleted', 'Product', product.sku, { name: product.name }, null);
    return res.status(200).json({ success: true, archived: false });
  },
});
