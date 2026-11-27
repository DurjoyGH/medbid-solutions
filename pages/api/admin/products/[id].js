// pages/api/admin/products/[id].js
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import StockAdjustmentLog from '@/models/StockAdjustmentLog';
import Category from '@/models/Category';
import Order from '@/models/Order';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { slugify } from '@/lib/utils/slugify';
import { validateProduct } from '@/lib/products/validation';
import { findProductConflicts } from '@/lib/products/conflicts';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;
  await dbConnect();
  const { id } = req.query;

  const product = await Product.findById(id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  if (req.method === 'GET') {
    const variants = await ProductVariant.find({ product: id }).lean();
    const inventories = await Inventory.find({ variant: { $in: variants.map((v) => v._id) } }).lean();
    const invByVariant = Object.fromEntries(inventories.map((i) => [i.variant.toString(), i]));
    const sizes = variants.map((v) => ({ _id: v._id, size: v.size, quantity: invByVariant[v._id.toString()]?.availableQuantity ?? 0 }));
    return res.status(200).json({ ...product.toObject(), sizes });
  }

  if (req.method === 'PUT') {
    const body = req.body;
    const previousValue = { name: product.name, price: product.price, status: product.status };

    // Validate the result of the update, not just the fields that were sent.
    const pick = (field, current) => (body[field] !== undefined ? body[field] : current);
    const errors = {
      ...validateProduct({
        name: pick('name', product.name),
        sku: product.sku,
        price: pick('price', product.price),
        salePrice: pick('salePrice', product.salePrice),
        categoryId: pick('categoryId', product.category),
        brandId: pick('brandId', product.brand),
        status: pick('status', product.status),
        sizes: body.sizes,
      }),
      ...(await findProductConflicts({ ...body, sku: product.sku }, product)),
    };
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: Object.values(errors)[0], errors });
    }

    if (body.categoryId) {
      const category = await Category.findById(body.categoryId);
      if (!category) return res.status(400).json({ error: 'Invalid category.' });
      product.category = category._id;
      product.rootCategory = category.parentCategory || category._id;
    }
    if (body.brandId) product.brand = body.brandId;
    if (body.name) { product.name = body.name.trim(); if (!body.slug) product.slug = slugify(body.name); }
    if (body.slug) product.slug = body.slug;

    ['price', 'salePrice', 'weight', 'description', 'shortDescription', 'materials', 'care', 'specifications', 'benefits', 'useCases',
      'sizeGuide', 'estimatedDelivery', 'shippingNotice', 'returnPolicy', 'colors', 'status', 'isNew', 'isBestSeller']
      .forEach((f) => { if (body[f] !== undefined) product[f] = body[f]; });

    const previousImages = product.images.map((image) => image.url);
    if (body.images) product.images = body.images.map((url, i) => ({ url, displayOrder: i }));

    await product.save();

    // A cleanup failure only leaves an unused file behind; the save has happened.
    const keptImages = new Set(product.images.map((image) => image.url));
    await deleteUnusedImages(previousImages.filter((url) => !keptImages.has(url)))
      .catch((err) => console.error('Removed photo cleanup failed:', err));

    if (Array.isArray(body.sizes)) {
      const existingVariants = await ProductVariant.find({ product: product._id });
      const incomingSizeNames = body.sizes.map((s) => (typeof s === 'string' ? s : s.size));

      for (const variant of existingVariants) {
        // incomingSizeNames could have null for 'No Size'
        const isIncomingBase = incomingSizeNames.includes(null) || incomingSizeNames.includes('No Size') || incomingSizeNames.includes(undefined) || incomingSizeNames.includes('');
        const shouldKeep = variant.size === null ? isIncomingBase : incomingSizeNames.includes(variant.size);
        if (!shouldKeep) {
          await Inventory.deleteOne({ variant: variant._id });
          await variant.deleteOne();
        }
      }

      for (const s of body.sizes) {
        const sizeName = typeof s === 'string' ? s : s.size;
        const quantity = typeof s === 'string' ? 0 : Number(s.quantity) || 0;
        const isBase = !sizeName || sizeName === 'No Size';
        
        let variant = existingVariants.find((v) => isBase ? (v.size === null || v.size === 'No Size') : v.size === sizeName);
        if (!variant) {
          const variantSku = isBase ? product.sku : `${product.sku}-${slugify(sizeName).toUpperCase()}`;
          variant = await ProductVariant.create({ product: product._id, sku: variantSku, size: isBase ? null : sizeName, color: null });
          await Inventory.create({ variant: variant._id, sku: variantSku, availableQuantity: quantity });
        } else {
          const inv = await Inventory.findOne({ variant: variant._id });
          if (inv && inv.availableQuantity !== quantity) {
            const previousQty = inv.availableQuantity;
            inv.availableQuantity = quantity;
            await inv.save();
            await StockAdjustmentLog.create({ sku: variant.sku, delta: quantity - previousQty, reason: 'manual_adjustment', actor: session.user.id, previousQty, newQty: quantity });
          }
        }
      }
    }

    await AuditLog.create({
      adminUser: session.user.id, action: 'product.updated', targetEntity: 'Product', targetId: product.sku,
      previousValue, newValue: { name: product.name, price: product.price, status: product.status },
    });

    return res.status(200).json(product);
  }

  if (req.method === 'DELETE') {
    // DB Design's delete strategy: anything referenced by historical data
    // is soft-deleted, never physically removed. A product with order
    // history gets archived instead of deleted.
    const hasOrders = await Order.exists({ 'items.product': product._id });
    if (hasOrders) {
      product.status = 'Archived';
      await product.save();
      await AuditLog.create({ adminUser: session.user.id, action: 'product.archived', targetEntity: 'Product', targetId: product.sku, previousValue: null, newValue: { status: 'Archived' } });
      return res.status(200).json({ success: true, archived: true, message: 'Product has order history — archived instead of deleted.' });
    }

    const variants = await ProductVariant.find({ product: product._id });
    await Inventory.deleteMany({ variant: { $in: variants.map((v) => v._id) } });
    await ProductVariant.deleteMany({ product: product._id });
    await product.deleteOne();

    await AuditLog.create({ adminUser: session.user.id, action: 'product.deleted', targetEntity: 'Product', targetId: product.sku, previousValue: { name: product.name }, newValue: null });
    return res.status(200).json({ success: true, archived: false });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}