// lib/orders/delivery.js — which delivery area an address is in, and what that
// costs and takes. Used by the server that charges and by the pages that show it,
// so they always agree. Amounts and days are set in admin Settings.

export const DELIVERY_AREAS = [
  { key: 'dhakaCity', label: 'Inside Dhaka city', shortLabel: 'Dhaka city', feeField: 'shippingFeeDhakaCity', daysField: 'deliveryDaysDhakaCity' },
  { key: 'dhakaDivision', label: 'Dhaka division, outside the city', shortLabel: 'Rest of Dhaka division', feeField: 'shippingFeeDhakaDivision', daysField: 'deliveryDaysDhakaDivision' },
  { key: 'outsideDhaka', label: 'Other divisions', shortLabel: 'Other divisions', feeField: 'shippingFeeOutsideDhaka', daysField: 'deliveryDaysOutsideDhaka' },
];

// Ids from data/locations.
const DHAKA_DISTRICT = '47';
// Savar, Dhamrai, Keraniganj, Nawabganj, Dohar: in Dhaka district but outside the city.
const OUTSIDE_CITY_ZONES = new Set(['365', '366', '367', '368', '369']);
const DHAKA_DIVISION_DISTRICTS = new Set(['40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '50', '51', '52']);

/** Null while it cannot be told: no district yet, or Dhaka district without a zone. */
export function deliveryArea(cityId, zoneId) {
  const city = String(cityId || '');
  if (!city) return null;
  if (city === DHAKA_DISTRICT) {
    if (!zoneId) return null;
    return OUTSIDE_CITY_ZONES.has(String(zoneId)) ? 'dhakaDivision' : 'dhakaCity';
  }
  return DHAKA_DIVISION_DISTRICTS.has(city) ? 'dhakaDivision' : 'outsideDhaka';
}

/** { label, fee, days } of an area, from the shipping settings. Null for no area. */
export function deliveryOption(area, settings) {
  const found = DELIVERY_AREAS.find((a) => a.key === area);
  if (!found || !settings) return null;
  return { label: found.label, fee: settings[found.feeField], days: settings[found.daysField] };
}

/** One sentence about delivery times, for pages that have no address yet. */
export const deliveryTimes = (settings) =>
  `Delivery: Dhaka city ${settings.deliveryDaysDhakaCity}, elsewhere in Dhaka division ${settings.deliveryDaysDhakaDivision}, other divisions ${settings.deliveryDaysOutsideDhaka} business days.`;

// The sentence once filled into every new product. It is not the product's own text.
const OLD_PRODUCT_DEFAULT = /^Delivered in 3–5 business days within Dhaka, 5–7 days nationwide\.*$/;

/** A product's own delivery text (for example for bulky items), or ''. */
export function ownDeliveryText(product) {
  const own = (product.estimatedDelivery || '').trim();
  return own && !OLD_PRODUCT_DEFAULT.test(own) ? own : '';
}

/** The product's own delivery text, else the store's times. */
export const productDeliveryText = (product, settings) => ownDeliveryText(product) || (settings ? deliveryTimes(settings) : '');
