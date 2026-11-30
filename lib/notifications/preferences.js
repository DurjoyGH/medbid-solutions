// lib/notifications/preferences.js — the one definition of the email
// preferences, shared by the model, the API, the settings page and the senders.
// Safe to import in the browser: no server dependencies.

export const NOTIFICATION_OPTIONS = [
  {
    key: 'orderUpdates',
    label: 'Order Updates',
    description: 'Status updates on your orders',
    defaultValue: true,
    marketing: false,
  },
  {
    key: 'promotions',
    label: 'Promotions & Offers',
    description: 'Sales, discounts and special offers',
    defaultValue: false,
    marketing: true,
  },
  {
    key: 'newArrivals',
    label: 'New Arrivals',
    description: 'Be the first to know about new stock',
    defaultValue: true,
    marketing: true,
  },
];

const KEYS = NOTIFICATION_OPTIONS.map((option) => option.key);
export const MARKETING_KEYS = NOTIFICATION_OPTIONS.filter((option) => option.marketing).map((option) => option.key);

/** Fills in defaults, so accounts created before a preference existed behave correctly. */
export function normalizePreferences(stored) {
  return Object.fromEntries(
    NOTIFICATION_OPTIONS.map(({ key, defaultValue }) => [key, typeof stored?.[key] === 'boolean' ? stored[key] : defaultValue])
  );
}

/** Validates a client update. Returns only known boolean keys, or null if anything else was sent. */
export function parsePreferenceChanges(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const entries = Object.entries(input);
  const valid = entries.length > 0 && entries.every(([key, value]) => KEYS.includes(key) && typeof value === 'boolean');
  return valid ? Object.fromEntries(entries) : null;
}

export function findMarketingOption(key) {
  return NOTIFICATION_OPTIONS.find((option) => option.marketing && option.key === key) || null;
}
