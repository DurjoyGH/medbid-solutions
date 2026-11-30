// lib/content/tokens.js — words in {braces} inside page text, filled in from admin
// Settings so that charges and times are written in one place. Browser-safe.
import { DELIVERY_AREAS, deliveryOption, deliveryTimes } from '@/lib/orders/delivery';

export const TOKENS = {
  delivery_times: { label: 'Delivery times for all three areas, as one sentence', value: (s) => deliveryTimes(s) },
  delivery_charges: {
    label: 'Charge and time for each area',
    value: (s) => DELIVERY_AREAS.map((area) => {
      const { label, fee, days } = deliveryOption(area.key, s);
      return `${label}: ৳${fee}, ${days} business days.`;
    }).join(' '),
  },
  dhaka_city_days: { label: 'Delivery days inside Dhaka city', value: (s) => s.deliveryDaysDhakaCity },
  dhaka_division_days: { label: 'Delivery days in the rest of Dhaka division', value: (s) => s.deliveryDaysDhakaDivision },
  other_days: { label: 'Delivery days in other divisions', value: (s) => s.deliveryDaysOutsideDhaka },
  free_shipping_note: {
    label: 'Free shipping sentence',
    value: (s) => (s.freeShippingThreshold > 0
      ? `Orders of ৳${s.freeShippingThreshold.toLocaleString('en-US')} or more (after discounts) are delivered free.`
      : 'Free shipping may be offered from time to time. When it is, it is shown at checkout.'),
  },
  cancellation_hours: { label: 'Hours a customer has to cancel', value: (s) => String(s.cancellationWindowHours) },
};

/** { name: current text } for the ordersShipping settings. */
export const tokenValues = (settings) => Object.fromEntries(Object.entries(TOKENS).map(([name, token]) => [name, token.value(settings)]));

/** Fills tokens in every string of a page. Unknown {words} are left as typed. */
export function fillTokens(content, values) {
  if (typeof content === 'string') return content.replace(/\{([a-z_]+)\}/g, (whole, name) => (Object.hasOwn(values, name) ? values[name] : whole));
  if (Array.isArray(content)) return content.map((item) => fillTokens(item, values));
  if (content && typeof content === 'object') return Object.fromEntries(Object.entries(content).map(([key, value]) => [key, fillTokens(value, values)]));
  return content;
}
