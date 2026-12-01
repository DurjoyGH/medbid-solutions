// lib/products/stock.js — makes a product's sizes and stock match what the admin
// saved in the form. Always called inside a transaction.
//
// Stock is changed by the difference the admin made (loaded -> new number), not
// overwritten. If a customer bought something while the form was open, those
// sales are kept instead of being brought back by the old number.
import Cart from '@/models/Cart';
import Inventory from '@/models/Inventory';
import Order from '@/models/Order';
import ProductVariant from '@/models/ProductVariant';
import StockAdjustmentLog from '@/models/StockAdjustmentLog';
import Wishlist from '@/models/Wishlist';
import { HttpError } from '@/lib/api/adminRoute';
import { isBaseSize, variantSkuFor } from './validation';

const labelOf = (variant) => (variant.size ? `"${variant.size}"` : 'this product');

/**
 * @param {object} product The saved product (its SKU names the variants).
 * @param {{size: string|null, quantity: number, loaded?: number}[]} sizes What the form holds now.
 * @returns {Promise<{size: string, from: number, to: number}[]>} Stock that changed, for the log.
 */
export async function syncStock(product, sizes, { session, actorId }) {
  const variants = await ProductVariant.find({ product: product._id }).session(session);
  const matches = (variant, wanted) => (isBaseSize(wanted.size) ? isBaseSize(variant.size) : variant.size === wanted.size);

  // 1. Sizes that were taken out. One that customers have ordered must stay.
  for (const variant of variants.filter((v) => !sizes.some((wanted) => matches(v, wanted)))) {
    if (await Order.exists({ 'items.variant': variant._id }).session(session)) {
      throw new HttpError(409, `${labelOf(variant)} is in customer orders, so it cannot be removed. Set its quantity to 0 instead.`, { sizes: `${labelOf(variant)} is in customer orders. Set its quantity to 0 instead.` });
    }
    await Inventory.deleteOne({ variant: variant._id }, { session });
    await ProductVariant.deleteOne({ _id: variant._id }, { session });
    // Nobody keeps a size that no longer exists in a cart or wishlist.
    await Cart.updateMany({ 'items.variant': variant._id }, { $pull: { items: { variant: variant._id } } }, { session });
    await Wishlist.updateMany({ 'items.variant': variant._id }, { $pull: { items: { variant: variant._id } } }, { session });
  }

  // 2. Sizes that are new, and stock that was changed.
  const changes = [];
  for (const wanted of sizes) {
    const base = isBaseSize(wanted.size);
    const variant = variants.find((v) => matches(v, wanted));

    if (!variant) {
      const sku = variantSkuFor(product.sku, wanted.size);
      const [created] = await ProductVariant.create([{ product: product._id, sku, size: base ? null : wanted.size, color: null }], { session });
      await Inventory.create([{ variant: created._id, sku, availableQuantity: wanted.quantity }], { session });
      continue;
    }

    const known = Number.isInteger(wanted.loaded);
    const delta = known ? wanted.quantity - wanted.loaded : null;
    if (known && delta === 0) continue;

    const before = known
      ? await Inventory.findOneAndUpdate({ variant: variant._id, availableQuantity: { $gte: -delta } }, { $inc: { availableQuantity: delta } }, { new: false, session })
      : await Inventory.findOneAndUpdate({ variant: variant._id }, { $set: { availableQuantity: wanted.quantity } }, { new: false, session });

    if (!before) {
      if (!(await Inventory.exists({ variant: variant._id }).session(session))) {
        // The variant had lost its stock record; give it one.
        await Inventory.create([{ variant: variant._id, sku: variant.sku, availableQuantity: wanted.quantity }], { session });
        continue;
      }
      throw new HttpError(409, `The stock of ${labelOf(variant)} changed while you were editing. Close this form and open the product again.`, { sizes: `The stock of ${labelOf(variant)} changed while you were editing. Open the product again.` });
    }

    const previousQty = before.availableQuantity;
    const newQty = known ? previousQty + delta : wanted.quantity;
    if (newQty === previousQty) continue;
    await StockAdjustmentLog.create([{ sku: variant.sku, delta: newQty - previousQty, reason: 'manual_adjustment', actor: actorId, previousQty, newQty }], { session });
    changes.push({ size: variant.size || 'No size', from: previousQty, to: newQty });
  }

  return changes;
}
