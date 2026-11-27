// lib/orders/status.js — a customer may cancel only before dispatch.
export const CUSTOMER_CANCELLABLE_STATUSES = ['pending_payment', 'placed', 'confirmed', 'processing'];
