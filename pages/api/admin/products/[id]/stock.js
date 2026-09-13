// pages/api/admin/products/[id]/stock.js
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import StockAdjustmentLog from '@/models/StockAdjustmentLog';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;
  await dbConnect();

  const { id } = req.query;
  const { variantId, delta, reason } = req.body;
  if (!variantId || !delta || !reason) return res.status(400).json({ error: 'variantId, delta, and reason are required.' });

  const variant = await ProductVariant.findOne({ _id: variantId, product: id });
  if (!variant) return res.status(404).json({ error: 'Variant not found.' });

  const inventory = await Inventory.findOne({ variant: variant._id });
  if (!inventory) return res.status(404).json({ error: 'Inventory record not found.' });

  const previousQty = inventory.availableQuantity;
  const newQty = previousQty + Number(delta);
  if (newQty < 0) return res.status(400).json({ error: 'Adjustment would result in negative stock.' });

  inventory.availableQuantity = newQty;
  await inventory.save();
  await StockAdjustmentLog.create({ sku: variant.sku, delta: Number(delta), reason, actor: session.user.id, previousQty, newQty });

  // Keep Product.status in sync with real total stock across all variants.
  const siblingVariants = await ProductVariant.find({ product: id });
  const siblingInventories = await Inventory.find({ variant: { $in: siblingVariants.map((v) => v._id) } });
  const totalStock = siblingInventories.reduce((s, i) => s + i.availableQuantity, 0);
  const product = await Product.findById(id);
  if (product.status === 'Sold Out' && totalStock > 0) { product.status = 'Active'; await product.save(); }
  if (product.status === 'Active' && totalStock === 0) { product.status = 'Sold Out'; await product.save(); }

  return res.status(200).json({ success: true, inventory });
}
