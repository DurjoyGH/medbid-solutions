// Adds or removes stock of one size: POST { variantId, delta, reason }.
import mongoose from 'mongoose';
import Inventory from '@/models/Inventory';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import StockAdjustmentLog from '@/models/StockAdjustmentLog';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { LIMITS } from '@/lib/products/validation';

export default adminRoute('Products', {
  async POST(req, res, session) {
    const { id } = req.query;
    const { variantId, delta, reason } = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) throw new HttpError(404, 'Product not found.');
    if (typeof variantId !== 'string' || !mongoose.isValidObjectId(variantId)) throw new HttpError(400, 'Choose a size.');
    if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > LIMITS.quantity) throw new HttpError(400, 'The change must be a whole number, not 0.');
    if (typeof reason !== 'string' || !reason.trim() || reason.trim().length > 200) throw new HttpError(400, 'Give a reason (up to 200 characters).');

    const variant = await ProductVariant.findOne({ _id: variantId, product: id });
    if (!variant) throw new HttpError(404, 'Size not found.');

    // One atomic step, so a sale made at the same moment is never lost.
    const before = await Inventory.findOneAndUpdate({ variant: variant._id, availableQuantity: { $gte: -delta } }, { $inc: { availableQuantity: delta } }, { new: false });
    if (!before) {
      if (!(await Inventory.exists({ variant: variant._id }))) throw new HttpError(404, 'Stock record not found.');
      throw new HttpError(400, 'This would take the stock below 0.');
    }
    const previousQty = before.availableQuantity;
    const newQty = previousQty + delta;
    await StockAdjustmentLog.create({ sku: variant.sku, delta, reason: reason.trim(), actor: session.user.id, previousQty, newQty });

    // Keep the status in step with the real stock across all sizes.
    const variants = await ProductVariant.find({ product: id }).select('_id').lean();
    const [{ total = 0 } = {}] = await Inventory.aggregate([{ $match: { variant: { $in: variants.map((v) => v._id) } } }, { $group: { _id: null, total: { $sum: '$availableQuantity' } } }]);
    if (total > 0) await Product.updateOne({ _id: id, status: 'Sold Out' }, { $set: { status: 'Active' } });
    else await Product.updateOne({ _id: id, status: 'Active' }, { $set: { status: 'Sold Out' } });

    await recordAudit(session, 'product.stock_adjusted', 'Product', variant.sku, { quantity: previousQty }, { quantity: newQty, reason: reason.trim() });
    return res.status(200).json({ success: true, inventory: { variant: variant._id, sku: variant.sku, availableQuantity: newQty } });
  },
});
