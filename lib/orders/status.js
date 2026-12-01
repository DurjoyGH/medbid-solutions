// lib/orders/status.js — the order lifecycle, in one place for the model, the
// APIs and the screens. Safe to import in the browser.

export const ORDER_STATUSES = [
  'pending_payment', 'placed', 'confirmed', 'processing',
  'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned',
];

// Normal flow: placed -> confirmed -> shipped -> delivered, with cancelled
// available at each step. An admin can go beyond this only by a recorded override.
export const ORDER_TRANSITIONS = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
  // Statuses from earlier versions of the shop:
  pending_payment: ['placed', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  returned: [],
};

/**
 * Orders that do not (or will not) bring in money. Sales, revenue, "spent" and every
 * report leave them out, so the Dashboard, Analytics and Customers always agree.
 */
export const UNCOUNTED_STATUSES = ['cancelled', 'returned', 'pending_payment'];

/** Orders waiting for the shop to act on them. */
export const PENDING_STATUSES = ['pending_payment', 'placed', 'confirmed', 'processing'];

/** These put the goods back on the shelf. */
export const STOCK_RELEASING_STATUSES = ['cancelled', 'returned'];

// A customer may cancel only before dispatch.
export const CUSTOMER_CANCELLABLE_STATUSES = ['pending_payment', 'placed', 'confirmed', 'processing'];

export const PAYMENT_STATUSES = {
  due_on_delivery: { label: 'Due on delivery', tone: 'text-ochre' },
  paid: { label: 'Paid', tone: 'text-success' },
  failed: { label: 'Failed', tone: 'text-danger' },
  refunded: { label: 'Refunded', tone: 'text-ink/60' },
};
