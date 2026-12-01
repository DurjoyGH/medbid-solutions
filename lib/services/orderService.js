// lib/services/orderService.js
import Inventory from '@/models/Inventory';
import StockReservation from '@/models/StockReservation';
import StockAdjustmentLog from '@/models/StockAdjustmentLog';
import '@/models/Category'; // registered for the populate below
import { cleanVariant } from '@/utils/variant';

/** Product fields every customer-facing order view needs. */
export const ORDER_PRODUCT_POPULATE = {
  path: 'items.product',
  select: 'name slug images category rootCategory',
  populate: [
    { path: 'category', select: 'name' },
    { path: 'rootCategory', select: 'name' },
  ],
};

// The frontend (Track pages, admin Orders page, InvoiceModal — built in
// earlier turns) reads `order.pathao.consignment_id` / `order_status`
// (snake_case, matching Pathao's own API). The Mongoose schema uses
// camelCase (consistent with the rest of the model). This is the single
// adapter point that reconciles the two without touching every already-
// built frontend page.
export function serializeOrder(orderDoc) {
  const order = orderDoc.toObject ? orderDoc.toObject() : orderDoc;
  
  const grandTotal = parseFloat(order.grandTotal?.toString() || 0);

  return {
    ...order,
    total: grandTotal,
    subtotal: parseFloat(order.subtotal?.toString() || 0),
    discountTotal: parseFloat(order.discountTotal?.toString() || 0),
    shippingCost: parseFloat(order.shippingCost?.toString() || 0),
    taxTotal: parseFloat(order.taxTotal?.toString() || 0),
    grandTotal,
    items: (order.items || []).map((item) => ({
      ...item,
      id: item._id,
      name: item.productNameSnapshot,
      slug: item.product?.slug || '',
      image: item.product?.images?.[0]?.url || item.product?.images?.[0] || '/placeholder.png',
      colorLabel: cleanVariant(item.colorSnapshot),
      sizeLabel: cleanVariant(item.sizeSnapshot),
      productType: item.product?.category?.name || '',
      categoryName: item.product?.rootCategory?.name || '',
      price: parseFloat(item.unitPrice?.toString() || 0),
    })),
    pathao: order.pathao?.consignmentId
      ? { consignment_id: order.pathao.consignmentId, order_status: order.pathao.orderStatus }
      : null,
  };
}

// FR-014: reverses a stock reservation — used on both customer-initiated
// cancellation (within the 12-hour window) and admin-initiated
// cancellation/return. Idempotent via `inventoryRestored`, so it's safe to
// call from multiple code paths without double-crediting stock. Pass a database
// session to make it part of a transaction.
export async function restoreOrderStock(order, { session } = {}) {
  if (order.inventoryRestored) return;

  for (const item of order.items) {
    const before = await Inventory.findOne({ sku: item.sku }).session(session || null);
    const updated = await Inventory.release(item.sku, item.quantity, { session });
    await StockAdjustmentLog.create([{
      sku: item.sku, delta: item.quantity, reason: 'order_cancelled', actor: null,
      previousQty: before?.availableQuantity ?? 0, newQty: updated?.availableQuantity ?? 0,
    }], { session });
  }

  await StockReservation.updateMany({ order: order._id }, { status: 'released' }, { session });
  order.inventoryRestored = true;
}

/**
 * The other way round: an order that had been cancelled or returned is being
 * reopened, so its goods are taken off the shelf again. Returns the SKUs that do
 * not have enough stock (nothing is taken then); otherwise an empty list.
 * Must run inside a transaction, which undoes the part already taken.
 */
export async function reopenOrderStock(order, { session, actor = null } = {}) {
  if (!order.inventoryRestored) return [];

  const short = [];
  for (const item of order.items) {
    const before = await Inventory.findOne({ sku: item.sku }).session(session || null);
    const updated = await Inventory.reserve(item.sku, item.quantity, { session });
    if (!updated) {
      short.push(item.productNameSnapshot || item.sku);
      continue;
    }
    await StockAdjustmentLog.create([{
      sku: item.sku, delta: -item.quantity, reason: 'order_reopened', actor,
      previousQty: before?.availableQuantity ?? 0, newQty: updated.availableQuantity,
    }], { session });
  }
  if (short.length) return short;

  await StockReservation.updateMany({ order: order._id }, { status: 'committed' }, { session });
  order.inventoryRestored = false;
  return [];
}
