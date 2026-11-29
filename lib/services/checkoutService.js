// lib/services/checkoutService.js
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import StockReservation from '@/models/StockReservation';
import Order from '@/models/Order';
import Coupon from '@/models/Coupon';
import CouponUsage from '@/models/CouponUsage';
import { getSettings } from '@/lib/settings/server';
import { shippingCharge, taxCharge } from '@/lib/orders/pricing';
import { alertLowStock, alertNewOrder } from '@/lib/notifications/adminAlerts';
import { getNextOrderNumber } from '@/lib/utils/counter';
import { calculatePathaoShippingCost } from '@/lib/services/pathaoService';
import { sendOrderConfirmationEmail } from '@/lib/email/emails';
import { isQuantity } from '@/utils/quantity';

export class CheckoutError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Scoped exactly to what's real today, per your instruction.
const SUPPORTED_PAYMENT_METHODS = ['Cash on Delivery'];
const SUPPORTED_SHIPPING_METHODS = ['pathao'];

// SECURITY: prices are never trusted from the client at checkout time.
// - Registered customers: read straight from their own server-side Cart
//   (where unitPriceSnapshot was already computed server-side at add-to-cart
//   time — the client can't tamper with a value it never sent).
// - Guests: no server cart exists, so price is resolved fresh from the
//   live Product document at this moment, ignoring any price the client
//   included in the request body.
async function resolveLineItems({ session, isGuest, userId, guestItems }) {
  if (!isGuest) {
    const cart = await Cart.findOne({ user: userId }).session(session);
    if (!cart || cart.items.length === 0) throw new CheckoutError('Your cart is empty.');
    if (!cart.items.every((line) => isQuantity(line.quantity))) throw new CheckoutError('Quantities must be whole numbers of at least 1. Please update your bag.');
    return cart.items.map((item) => ({
      productId: item.product, variantId: item.variant, sku: item.sku,
      quantity: item.quantity, unitPrice: parseFloat(item.unitPriceSnapshot.toString()),
      colorSnapshot: item.colorSnapshot, sizeSnapshot: item.sizeSnapshot,
    }));
  }

  if (!Array.isArray(guestItems) || guestItems.length === 0) throw new CheckoutError('Your bag is empty.');
  if (guestItems.length > 100) throw new CheckoutError('There are too many items in your bag.');
  if (!guestItems.every((line) => isQuantity(line?.quantity))) throw new CheckoutError('Quantities must be whole numbers of at least 1.');

  const resolved = [];
  for (const line of guestItems) {
    const product = await Product.findById(line.productId).session(session);
    if (!product || product.status !== 'Active') throw new CheckoutError('One of the items in your bag is no longer available.');

    const rawSize = typeof line.size === 'string' ? line.size.trim() : line.size;
    const hasRequestedSize = rawSize && rawSize !== 'No Size' && rawSize !== '';

    let variant = null;
    if (hasRequestedSize) {
      variant = await ProductVariant.findOne({ product: product._id, size: rawSize }).session(session);
    }

    if (!variant) {
      // Find base variant (where size is null, 'No Size', or empty)
      variant = await ProductVariant.findOne({ product: product._id, size: { $in: [null, 'No Size', ''] } }).session(session);
    }

    if (!variant) {
      // Fallback: If product has only one variant, use it regardless
      const allVariants = await ProductVariant.find({ product: product._id }).session(session);
      if (allVariants.length === 1) {
        variant = allVariants[0];
      }
    }

    if (!variant) {
      const errorMsg = hasRequestedSize
        ? `The selected size for "${product.name}" is no longer available.`
        : `"${product.name}" is no longer available.`;
      throw new CheckoutError(errorMsg);
    }

    const unitPrice = parseFloat((product.salePrice ?? product.price).toString());
    resolved.push({
      productId: product._id, variantId: variant._id, sku: variant.sku, quantity: Number(line.quantity),
      unitPrice, colorSnapshot: line.color || '', sizeSnapshot: hasRequestedSize ? rawSize : '',
    });
  }
  return resolved;
}

// FR-014: atomic per-SKU reservation. If item N of the order fails (not
// enough stock), everything reserved for items 1..N-1 in this same loop is
// explicitly released before throwing — belt-and-suspenders alongside the
// transaction abort that would roll it back anyway, so the error message
// can name the specific SKU that failed.
async function reserveStockOrThrow(lineItems, session) {
  const reservedSoFar = [];
  for (const item of lineItems) {
    const inventory = await Inventory.reserve(item.sku, item.quantity, { session });
    if (!inventory) {
      for (const done of reservedSoFar) await Inventory.release(done.sku, done.quantity, { session });
      throw new CheckoutError(`One of the items in your order just sold out (SKU: ${item.sku}). Please adjust the quantity and try again.`, 409);
    }
    reservedSoFar.push(item);
  }
}

async function applyCoupon({ code, subtotal, userId, session }) {
  if (!code) return { discountTotal: 0, coupon: null };

  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() }).session(session);
  const now = new Date();
  if (!coupon || !coupon.isActive || now < coupon.validFrom || now > coupon.validUntil) {
    throw new CheckoutError('This coupon is no longer valid.');
  }

  const minOrderValue = parseFloat(coupon.minOrderValue.toString());
  if (subtotal < minOrderValue) throw new CheckoutError(`This coupon requires a minimum order of ৳${minOrderValue.toLocaleString()}.`);

  const totalUsage = await CouponUsage.countDocuments({ coupon: coupon._id }).session(session);
  if (coupon.maxUsageTotal && totalUsage >= coupon.maxUsageTotal) throw new CheckoutError('This coupon has reached its usage limit.');

  if (userId && coupon.maxUsagePerCustomer) {
    const customerUsage = await CouponUsage.countDocuments({ coupon: coupon._id, user: userId }).session(session);
    if (customerUsage >= coupon.maxUsagePerCustomer) throw new CheckoutError('You have already used this coupon the maximum number of times.');
  }

  const discountValue = parseFloat(coupon.discountValue.toString());
  const discountTotal = coupon.discountType === 'percentage' ? Math.round(subtotal * (discountValue / 100)) : discountValue;
  return { discountTotal: Math.min(discountTotal, subtotal), coupon };
}

async function totalWeightKg(lineItems, session) {
  const products = await Product.find({ _id: { $in: lineItems.map((i) => i.productId) } }).session(session).lean();
  const weightById = Object.fromEntries(products.map((p) => [p._id.toString(), p.weight || 0.5]));
  return lineItems.reduce((sum, i) => sum + (weightById[i.productId.toString()] || 0.5) * i.quantity, 0);
}

/** Alerts only for items this order pushed to the threshold, not on every later sale. */
async function alertItemsRunningLow(order) {
  try {
    const { lowStockThreshold } = (await getSettings()).ordersShipping;
    const ordered = new Map();
    for (const item of order.items) ordered.set(item.sku, (ordered.get(item.sku) || 0) + item.quantity);

    const stock = await Inventory.find({ sku: { $in: [...ordered.keys()] } }).lean();
    const crossed = stock.filter((i) => i.availableQuantity <= lowStockThreshold && i.availableQuantity + ordered.get(i.sku) > lowStockThreshold);

    await alertLowStock(crossed.map((i) => ({
      sku: i.sku,
      quantity: i.availableQuantity,
      name: order.items.find((item) => item.sku === i.sku)?.productNameSnapshot || i.sku,
    })));
  } catch (err) {
    console.error('Low stock check failed:', err);
  }
}

export async function placeOrder(payload) {
  await dbConnect();
  const { userId, userEmail, isGuest, guestInfo, items: guestItems, shippingAddress, billingAddress, paymentMethod, shippingMethod, couponCode, note, altPhone, whatsapp, email } = payload;

  if (!SUPPORTED_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new CheckoutError(`${paymentMethod} isn't available yet — please select Cash on Delivery.`);
  }
  if (!SUPPORTED_SHIPPING_METHODS.includes(shippingMethod)) {
    throw new CheckoutError('This delivery method isn\'t available yet — please select Courier Delivery (Pathao).');
  }
  if (isGuest && (!guestInfo?.name?.trim() || !guestInfo?.phone?.trim())) {
    throw new CheckoutError('Name and phone number are required.');
  }
  if (!shippingAddress?.address || !shippingAddress?.cityId || !shippingAddress?.zoneId) {
    throw new CheckoutError('A complete shipping address is required.');
  }

  const mongoSession = await mongoose.startSession();
  let order;

  try {
    await mongoSession.withTransaction(async () => {
      const lineItems = await resolveLineItems({ session: mongoSession, isGuest, userId, guestItems });

      await reserveStockOrThrow(lineItems, mongoSession);

      const subtotal = lineItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const { discountTotal, coupon } = await applyCoupon({ code: couponCode, subtotal, userId, session: mongoSession });

      const settings = await getSettings();
      const merchandise = subtotal - discountTotal;
      const taxTotal = taxCharge(merchandise, settings.taxCurrency);

      const courierFee = await calculatePathaoShippingCost({
        cityId: shippingAddress.cityId,
        zoneId: shippingAddress.zoneId,
        weightKg: await totalWeightKg(lineItems, mongoSession),
      });
      const shippingCost = shippingCharge(courierFee, merchandise, settings.ordersShipping);

      const grandTotal = subtotal - discountTotal + shippingCost + taxTotal;
      const orderId = await getNextOrderNumber();

      const productDocs = await Product.find({ _id: { $in: lineItems.map((i) => i.productId) } }).session(mongoSession).lean();
      const productById = Object.fromEntries(productDocs.map((p) => [p._id.toString(), p]));

      const orderItems = lineItems.map((i) => ({
        product: i.productId, variant: i.variantId, sku: i.sku,
        productNameSnapshot: productById[i.productId.toString()]?.name || 'Product',
        colorSnapshot: i.colorSnapshot, sizeSnapshot: i.sizeSnapshot,
        unitPrice: i.unitPrice, quantity: i.quantity, lineTotal: i.unitPrice * i.quantity,
      }));

      const customerNote = (note || shippingAddress?.note || '').trim() || null;
      const customerAltPhone = (altPhone || shippingAddress?.altPhone || '').trim() || null;
      const customerWhatsapp = (whatsapp || guestInfo?.whatsapp || shippingAddress?.whatsapp || '').trim() || null;
      const customerEmail = (email || userEmail || guestInfo?.email || shippingAddress?.email || '').trim() || null;

      const [createdOrder] = await Order.create([{
        orderId,
        user: isGuest ? null : userId,
        guestName: isGuest ? guestInfo.name : null,
        guestPhone: isGuest ? guestInfo.phone : null,
        guestWhatsapp: isGuest ? customerWhatsapp : null,
        guestEmail: isGuest ? customerEmail : null,
        customerEmail,
        whatsapp: customerWhatsapp,
        altPhone: customerAltPhone,
        note: customerNote,
        status: 'placed',
        shippingAddressSnapshot: shippingAddress,
        billingAddressSnapshot: billingAddress || shippingAddress,
        items: orderItems,
        subtotal, discountTotal, shippingCost, taxTotal, grandTotal,
        couponCode: coupon?.code || null,
        paymentMethod, paymentStatus: 'due_on_delivery',
        shippingMethod,
        statusHistory: [{ status: 'placed', changedBy: isGuest ? 'Guest' : 'Customer', note: 'Order placed', at: new Date() }],
      }], { session: mongoSession });

      order = createdOrder;

      for (const i of lineItems) {
        await StockReservation.create([{
          order: order._id, sku: i.sku, quantity: i.quantity, status: 'committed',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // formality — irrelevant once status is 'committed'
        }], { session: mongoSession });
      }

      if (coupon) {
        await CouponUsage.create([{ coupon: coupon._id, user: isGuest ? null : userId, order: order._id }], { session: mongoSession });
      }

      if (!isGuest) {
        await Cart.updateOne({ user: userId }, { $set: { items: [] } }).session(mongoSession);
      }
    });
  } finally {
    mongoSession.endSession();
  }

  // Side effects live OUTSIDE the transaction deliberately — an email
  // provider hiccup should never roll back an otherwise-successful order.
  try {
    const recipientEmail = isGuest ? order.guestEmail : userEmail;
    if (recipientEmail) await sendOrderConfirmationEmail(recipientEmail, order);
  } catch (err) { console.error('Order confirmation email failed:', err); }

  await alertNewOrder(order);
  await alertItemsRunningLow(order);

  return order;
}
