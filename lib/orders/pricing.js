// lib/orders/pricing.js — shipping and tax rules, used by the server that
// charges and the checkout page that shows the price, so they always agree.

/** `merchandise` is the subtotal after discounts. A threshold of 0 turns free shipping off. */
export const shippingCharge = (courierFee, merchandise, { freeShippingThreshold }) =>
  freeShippingThreshold > 0 && merchandise >= freeShippingThreshold ? 0 : courierFee;

export const taxCharge = (merchandise, { pricesIncludeTax, taxRate }) =>
  pricesIncludeTax ? 0 : Math.round(merchandise * ((taxRate || 0) / 100));
