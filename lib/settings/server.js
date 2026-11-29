// lib/settings/server.js — the one place the server reads store settings.
import dbConnect from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { CONTACT_FALLBACK, DEFAULT_SETTINGS } from './schema';
import { DELIVERY_AREAS } from '@/lib/orders/delivery';

/** Every section, with defaults filled in. */
export async function getSettings() {
  await dbConnect();
  const doc = await Settings.findOne().lean();
  return Object.fromEntries(
    Object.entries(DEFAULT_SETTINGS).map(([section, defaults]) => [section, { ...defaults, ...doc?.[section] }])
  );
}

/** What anyone may see. Never add alert recipients or other internal values. */
export function toPublicSettings({ general, taxCurrency, ordersShipping, maintenance }) {
  return {
    storeName: general.storeName,
    supportEmail: general.supportEmail || CONTACT_FALLBACK.supportEmail,
    supportPhone: general.supportPhone || CONTACT_FALLBACK.supportPhone,
    address: general.address || CONTACT_FALLBACK.address,
    taxName: taxCurrency.taxName,
    taxRate: taxCurrency.taxRate,
    pricesIncludeTax: taxCurrency.pricesIncludeTax,
    cancellationWindowHours: ordersShipping.cancellationWindowHours,
    returnWindowDays: ordersShipping.returnWindowDays,
    freeShippingThreshold: ordersShipping.freeShippingThreshold,
    lowStockThreshold: ordersShipping.lowStockThreshold,
    ...Object.fromEntries(DELIVERY_AREAS.flatMap(({ feeField, daysField }) => [[feeField, ordersShipping[feeField]], [daysField, ordersShipping[daysField]]])),
    maintenanceMode: maintenance.maintenanceMode,
  };
}
