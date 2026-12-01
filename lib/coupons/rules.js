// lib/coupons/rules.js — what a coupon is allowed to be, and when it can be used.
// One definition for the admin form, the admin API, checkout, the coupon check
// and the announcements, so they cannot disagree. Safe to import in the browser.

export const COUPON_LIMITS = { description: 200, fixedMax: 100_000, minOrderMax: 10_000_000, usageMax: 1_000_000 };

// Letters and digits, with a few symbols: some existing codes contain "%".
const CODE = /^[A-Z0-9][A-Z0-9_.%-]{1,29}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// Bangladesh has no daylight saving, so a day always runs from +06:00 to +06:00.
const OFFSET = '+06:00';
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });

/** "2026-12-31": the Bangladesh calendar day that holds this moment. */
export const dayOf = (value) => dayFormat.format(new Date(value));
export const startOfDay = (value) => new Date(`${dayOf(value)}T00:00:00.000${OFFSET}`);
export const endOfDay = (value) => new Date(`${dayOf(value)}T23:59:59.999${OFFSET}`);

/**
 * "Valid until 31 December" means all of the 31st. Dates are compared as whole
 * days, which also covers coupons saved before dates were stored this way.
 * @returns {'scheduled' | 'running' | 'expired'}
 */
export function couponTiming({ validFrom, validUntil }, now = new Date()) {
  if (validFrom && now < startOfDay(validFrom)) return 'scheduled';
  if (validUntil && now > endOfDay(validUntil)) return 'expired';
  return 'running';
}

/** What an admin sees: the switch, the dates and the usage limit together. */
export function couponStatus({ isActive, validFrom, validUntil, maxUsageTotal, used = 0 }, now = new Date()) {
  if (!isActive) return 'Inactive';
  const timing = couponTiming({ validFrom, validUntil }, now);
  if (timing === 'scheduled') return 'Scheduled';
  if (timing === 'expired') return 'Expired';
  if (maxUsageTotal > 0 && used >= maxUsageTotal) return 'Exhausted';
  return 'Active';
}

const validDay = (text) => DAY.test(text) && new Date(`${text}T00:00:00Z`).toISOString().startsWith(text);

/**
 * Checks what the admin typed. `input` uses the form's field names; the same
 * names key the errors. `keepCode` is the coupon's current code, which is not
 * checked again when unchanged (older codes may break today's pattern).
 * @returns {{ values: object | null, errors: Record<string, string> }}
 */
export function parseCouponInput(input, { keepCode = null } = {}) {
  const errors = {};
  const body = input && typeof input === 'object' ? input : {};
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  // A blank box means "nothing", which each rule below reads as its own default.
  const number = (value) => (value === '' || value == null ? 0 : typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN);

  const code = text(body.code).toUpperCase();
  if (!code) errors.code = 'Enter a coupon code.';
  else if (code !== keepCode && !CODE.test(code)) errors.code = 'Use 2 to 30 letters or digits (also _ - . %), starting with a letter or digit.';

  const type = body.type === 'Percentage' || body.type === 'Fixed' ? body.type : null;
  if (!type) errors.type = 'Choose Percentage or Fixed.';

  const value = number(body.value);
  if (!Number.isFinite(value) || value <= 0) errors.value = 'Enter a discount above 0.';
  else if (type === 'Percentage' && value > 100) errors.value = 'A percentage cannot be more than 100.';
  else if (type === 'Fixed' && value > COUPON_LIMITS.fixedMax) errors.value = `A fixed discount cannot be more than ৳${COUPON_LIMITS.fixedMax.toLocaleString('en-US')}.`;
  else if (!Number.isInteger(value * 100)) errors.value = 'Use at most 2 decimal places.';

  const minOrder = number(body.minOrder);
  if (!Number.isFinite(minOrder) || minOrder < 0 || minOrder > COUPON_LIMITS.minOrderMax) errors.minOrder = 'Enter 0 or a positive amount.';

  const wholeNumber = (field, label) => {
    const n = number(body[field]);
    if (!Number.isInteger(n) || n < 0 || n > COUPON_LIMITS.usageMax) errors[field] = `${label} must be a whole number, or 0 for no limit.`;
    return n;
  };
  const usageLimit = wholeNumber('usageLimit', 'Total usage limit');
  const maxUsagePerCustomer = wholeNumber('maxUsagePerCustomer', 'Uses per customer');

  const from = text(body.validFrom);
  const until = text(body.validUntil);
  if (from && !validDay(from)) errors.validFrom = 'Choose a valid date.';
  if (!until) errors.validUntil = 'Choose the last day the coupon can be used.';
  else if (!validDay(until)) errors.validUntil = 'Choose a valid date.';
  if (!errors.validFrom && !errors.validUntil && from && until && from > until) errors.validUntil = 'This must be on or after "Valid from".';

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (description.length > COUPON_LIMITS.description) errors.description = `Keep it under ${COUPON_LIMITS.description} characters.`;

  if (body.status !== 'Active' && body.status !== 'Inactive') errors.status = 'Choose Active or Inactive.';

  if (Object.keys(errors).length) return { values: null, errors };
  return {
    errors,
    values: {
      code,
      discountType: type === 'Percentage' ? 'percentage' : 'fixed',
      discountValue: value,
      minOrderValue: minOrder,
      maxUsageTotal: usageLimit > 0 ? usageLimit : null,
      maxUsagePerCustomer: maxUsagePerCustomer > 0 ? maxUsagePerCustomer : null,
      // Blank "valid from" means usable straight away.
      validFrom: from ? startOfDay(`${from}T12:00:00${OFFSET}`) : new Date(),
      validUntil: endOfDay(`${until}T12:00:00${OFFSET}`),
      isActive: body.status === 'Active',
      description,
    },
  };
}
