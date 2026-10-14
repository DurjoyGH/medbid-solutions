// models/Order.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

// Full FR-011 lifecycle, replacing the old 5-value enum
// (Processing/Shipped/Delivered/Cancelled/Returned) that was missing
// Placed/Confirmed/Out for Delivery as distinct states — a real,
// previously-flagged gap.
const ORDER_STATUSES = [
  'pending_payment', 'placed', 'confirmed', 'processing',
  'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned',
];

const OrderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    sku: { type: String, required: true },
    productNameSnapshot: { type: String, required: true }, // frozen even if the product is later renamed
    colorSnapshot: { type: String, default: '' },
    sizeSnapshot: { type: String, default: '' },
    unitPrice: money({ required: true }),
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: money({ required: true }),
  },
  { _id: true }
);

const OrderSchema = new mongoose.Schema(
  {
    // Kept as `orderId` (not `orderNumber`) to match every already-built
    // frontend page that reads `order.orderId` — a DB Design table would
    // call this order_number; naming here follows the real app instead.
    orderId: { type: String, required: true, unique: true },

    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = guest order

    // FR-008: guest checkout, structured (not opaque JSON) so a guest can
    // be looked up by phone directly — the exact gap flagged repeatedly
    // across the Checkout/Track pages turns, now properly modeled.
    guestName: { type: String, default: null },
    guestPhone: { type: String, default: null },
    guestWhatsapp: { type: String, default: null },
    guestEmail: { type: String, default: null },
    customerEmail: { type: String, default: null },
    whatsapp: { type: String, default: null },
    altPhone: { type: String, default: null },
    note: { type: String, default: null },

    status: { type: String, enum: ORDER_STATUSES, default: 'placed' },

    shippingAddressSnapshot: { type: mongoose.Schema.Types.Mixed, required: true }, // frozen even if the address book entry is later edited/deleted
    billingAddressSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },

    items: [OrderItemSchema],

    subtotal: money({ required: true }),
    discountTotal: money({ default: 0 }),
    shippingCost: money({ default: 0 }),
    taxTotal: money({ default: 0 }),
    grandTotal: money({ required: true }),
    currency: { type: String, default: 'BDT' },

    couponCode: { type: String, default: null },

    paymentMethod: { type: String, default: null }, // open string, per FR-013's provider-agnostic design
    // Denormalized cache from payment-service — payment-service (once
    // extracted) remains the source of truth; this exists so the admin
    // order queue can filter by payment method without a cross-service join.
    paymentStatus: { type: String, enum: ['due_on_delivery', 'paid', 'failed', 'refunded'], default: null },

    shippingMethod: { type: String, enum: ['pathao', 'steadfast', 'own-fleet'], default: 'pathao' },
    pathao: {
      consignmentId: { type: String, default: null },
      orderStatus: { type: String, default: null },
    },
    trackingReference: { type: String, default: null }, // manual fallback for couriers without API integration

    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        changedBy: { type: String, required: true }, // "System" | "Customer" | admin display name
        note: { type: String, default: '' },
        isOverride: { type: Boolean, default: false }, // FR-011: status never moves backward except an explicit, audit-logged admin override
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],

    placedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date, default: null },
    inventoryRestored: { type: Boolean, default: false },
    isRead: { type: Boolean, default: false },
  },
  MONEY_SCHEMA_OPTIONS
);

OrderSchema.index({ user: 1, status: 1 }); // dominant query: "a customer's orders in a given status"
OrderSchema.index({ guestPhone: 1 }); // FR-011: guest order lookup by phone
OrderSchema.index({ status: 1, placedAt: -1 }); // admin order queue
OrderSchema.index({ paymentMethod: 1 });
OrderSchema.pre('validate', function (next) {
  if (!this.user && !this.guestPhone) {
    return next(new Error('An order must belong to a user or have a guestPhone.'));
  }
  next();
});

// FR-020: allowed status transitions — server-side enforcement
// Normal flow: placed -> confirmed -> shipped -> delivered, with cancelled available at each step.
export const ORDER_TRANSITIONS = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
  // Fallback for legacy / intermediate statuses:
  pending_payment: ['placed', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  returned: [],
};

if (mongoose.models.Order) {
  delete mongoose.models.Order;
}
export default mongoose.model('Order', OrderSchema);
