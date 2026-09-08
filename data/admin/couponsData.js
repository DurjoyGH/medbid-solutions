// data/admin/couponsData.js
// Mock coupons (Step 1 — Frontend), matching the DB Design doc's coupons
// table fields exactly: discount_type, discount_value, min_order_value,
// max_usage_total, max_usage_per_customer, valid_from, valid_until,
// is_active. Codes match the Coupon Usage report on the Analytics page (#2)
// so figures are consistent across both pages.

export const initialCoupons = [
  { id: 'cp1', code: 'WELCOME10', type: 'Percentage', value: 10, minOrder: 1000, usageLimit: 500, maxUsagePerCustomer: 1, used: 84,
    validFrom: '2026-06-01', validUntil: '2026-12-31', description: 'First-order welcome discount for new customers.', status: 'Active' },
  { id: 'cp2', code: 'FREESHIP', type: 'Fixed', value: 120, minOrder: 2000, usageLimit: 0, maxUsagePerCustomer: 3, used: 61,
    validFrom: '2026-07-01', validUntil: '2026-10-31', description: 'Covers standard shipping cost on qualifying orders.', status: 'Active' },
  { id: 'cp3', code: 'EID2026', type: 'Percentage', value: 15, minOrder: 1500, usageLimit: 1000, maxUsagePerCustomer: 1, used: 47,
    validFrom: '2026-08-15', validUntil: '2026-09-15', description: 'Eid seasonal promotion across all categories.', status: 'Active' },
  { id: 'cp4', code: 'FLASH500', type: 'Fixed', value: 500, minOrder: 5000, usageLimit: 50, maxUsagePerCustomer: 1, used: 19,
    validFrom: '2026-07-20', validUntil: '2026-07-27', description: 'One-week flash sale on large orders.', status: 'Inactive' },
  { id: 'cp5', code: 'NEWUSER', type: 'Percentage', value: 20, minOrder: 0, usageLimit: 0, maxUsagePerCustomer: 1, used: 12,
    validFrom: '2026-08-01', validUntil: '2026-12-31', description: 'Applied automatically on the first order after signup.', status: 'Active' },
  { id: 'cp6', code: 'WINTER2026', type: 'Percentage', value: 12, minOrder: 1000, usageLimit: 300, maxUsagePerCustomer: 2, used: 0,
    validFrom: '2026-11-01', validUntil: '2026-12-15', description: 'Upcoming winter sale — scheduled ahead of launch.', status: 'Active' },
];

// FR-015 alt flow: "If the coupon becomes invalid... the discount is
// removed." This computes the *actual* usable state, distinct from the
// admin's manual Active/Inactive toggle — a coupon can be manually "Active"
// but still effectively Scheduled, Expired, or Exhausted right now.
export function getEffectiveStatus(coupon, now = new Date()) {
  if (coupon.status === 'Inactive') return 'Inactive';
  if (coupon.validFrom && now < new Date(coupon.validFrom)) return 'Scheduled';
  if (coupon.validUntil && now > new Date(coupon.validUntil + 'T23:59:59')) return 'Expired';
  if (coupon.usageLimit > 0 && coupon.used >= coupon.usageLimit) return 'Exhausted';
  return 'Active';
}
