// lib/settings/schema.js — every editable setting, its limits and its default.
// Browser-safe: the form and the API validate with the same rules.
import { EMAIL_PATTERN } from '@/constants/auth';
import { brand } from '@/constants/brand';

const text = (label, max, extra = {}) => ({ type: 'text', label, max, ...extra });
const integer = (label, min, max) => ({ type: 'integer', label, min, max });
const toggle = (label) => ({ type: 'boolean', label });
const days = (label) => text(label, 7, { required: true, pattern: /^\d{1,2}(\s?[-–]\s?\d{1,2})?$/, patternMessage: 'Write a number or a range, for example 2 or 2–3.' });
const fee = (label) => integer(label, 0, 100_000);

export const MAX_ALERT_RECIPIENTS = 10;

export const SETTINGS_SCHEMA = {
  general: {
    storeName: text('Store name', 80, { required: true }),
    supportEmail: { type: 'email', label: 'Support email', max: 254 },
    supportPhone: text('Support phone', 30, { pattern: /^[+\d][\d\s()-]*$/ }),
    address: text('Business address', 200),
  },
  taxCurrency: {
    taxName: text('Tax name', 20, { required: true }),
    taxRate: { type: 'number', label: 'Tax rate', min: 0, max: 100 },
    pricesIncludeTax: toggle('Prices include tax'),
  },
  ordersShipping: {
    cancellationWindowHours: integer('Cancellation window', 0, 720),
    returnWindowDays: integer('Return window', 0, 365),
    freeShippingThreshold: integer('Free shipping threshold', 0, 10_000_000),
    shippingFeeDhakaCity: fee('Charge inside Dhaka city'),
    shippingFeeDhakaDivision: fee('Charge in Dhaka division'),
    shippingFeeOutsideDhaka: fee('Charge in other divisions'),
    deliveryDaysDhakaCity: days('Days inside Dhaka city'),
    deliveryDaysDhakaDivision: days('Days in Dhaka division'),
    deliveryDaysOutsideDhaka: days('Days in other divisions'),
    lowStockThreshold: integer('Low stock threshold', 0, 100_000),
  },
  notifications: {
    newOrderAlerts: toggle('New order alerts'),
    refundAlerts: toggle('Cancellation and refund alerts'),
    lowStockAlerts: toggle('Low stock alerts'),
    newCustomerAlerts: toggle('New customer alerts'),
    contactMessageAlerts: toggle('Contact message alerts'),
    alertRecipients: { type: 'emails', label: 'Alert recipients', max: 1000 },
  },
  maintenance: {
    maintenanceMode: toggle('Maintenance mode'),
  },
};

export const DEFAULT_SETTINGS = {
  general: { storeName: brand.fullName, supportEmail: '', supportPhone: '', address: '' },
  taxCurrency: { currencyCode: 'BDT', currencySymbol: '৳', taxName: 'VAT', taxRate: 0, pricesIncludeTax: true },
  ordersShipping: { cancellationWindowHours: 12, returnWindowDays: 7, freeShippingThreshold: 2000, lowStockThreshold: 15,
    shippingFeeDhakaCity: 60, shippingFeeDhakaDivision: 90, shippingFeeOutsideDhaka: 120,
    deliveryDaysDhakaCity: '1–2', deliveryDaysDhakaDivision: '2–3', deliveryDaysOutsideDhaka: '3–5',
  },
  notifications: { newOrderAlerts: true, refundAlerts: true, lowStockAlerts: true, newCustomerAlerts: false, contactMessageAlerts: true, alertRecipients: '' },
  maintenance: { maintenanceMode: false },
};

/** Shown to shoppers until an admin fills these in. */
export const CONTACT_FALLBACK = {
  supportEmail: brand.email,
  supportPhone: '+880 1570-237565',
  address: brand.address,
};

export const parseEmailList = (value) => [...new Set(String(value || '').split(/[,;\n]/).map((e) => e.trim().toLowerCase()).filter(Boolean))];

function checkField(rule, value) {
  if (rule.type === 'boolean') return typeof value === 'boolean' ? { value } : { error: 'Must be on or off.' };

  if (rule.type === 'number' || rule.type === 'integer') {
    const number = typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN;
    const valid = Number.isFinite(number) && (rule.type === 'number' || Number.isInteger(number));
    if (!valid) return { error: `Enter a ${rule.type === 'integer' ? 'whole ' : ''}number.` };
    if (number < rule.min || number > rule.max) return { error: `Must be between ${rule.min} and ${rule.max.toLocaleString('en-US')}.` };
    return { value: number };
  }

  if (typeof value !== 'string') return { error: 'Must be text.' };
  const trimmed = value.trim();
  if (rule.required && !trimmed) return { error: `${rule.label} is required.` };
  if (trimmed.length > rule.max) return { error: `Must be ${rule.max} characters or fewer.` };

  if (rule.type === 'emails') {
    const emails = parseEmailList(trimmed);
    const bad = emails.find((e) => !EMAIL_PATTERN.test(e) || /[<>"]/.test(e));
    if (bad) return { error: `"${bad}" is not a valid email address.` };
    if (emails.length > MAX_ALERT_RECIPIENTS) return { error: `Add at most ${MAX_ALERT_RECIPIENTS} addresses.` };
    return { value: emails.join(', ') };
  }

  if (trimmed && rule.type === 'email' && !EMAIL_PATTERN.test(trimmed)) return { error: 'Enter a valid email address.' };
  if (trimmed && rule.pattern && !rule.pattern.test(trimmed)) return { error: rule.patternMessage || 'Use digits, spaces, +, - and brackets only.' };
  return { value: trimmed };
}

/** Unknown sections and fields are refused; only listed fields come back. */
export function validateSettings(section, data) {
  const rules = Object.hasOwn(SETTINGS_SCHEMA, section) ? SETTINGS_SCHEMA[section] : null;
  if (!rules || !data || typeof data !== 'object') return { values: null, errors: { form: 'Unknown settings section.' } };

  const values = {};
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const result = checkField(rule, data[field]);
    if (result.error) errors[field] = result.error;
    else values[field] = result.value;
  }
  return { values, errors };
}
