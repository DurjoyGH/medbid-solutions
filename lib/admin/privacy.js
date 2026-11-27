// lib/admin/privacy.js — reporting pages are open to roles (e.g. Viewer) that
// may see figures but not people. This trims personal data for them.
const has = (actor, ...permissions) => permissions.some((p) => actor.permissions.includes(p));

export const canSeeCustomerNames = (actor) => has(actor, 'Customers', 'Orders', 'Returns & Refunds');

export const canSeeCustomerContacts = (actor) => has(actor, 'Customers');

export function limitAnalytics(actor, report) {
  const names = canSeeCustomerNames(actor);
  const contacts = canSeeCustomerContacts(actor);

  return {
    ...report,
    topCustomers: report.topCustomers.map((c, i) => ({
      ...c,
      name: names ? c.name : `Customer ${i + 1}`,
      email: contacts ? c.email : '',
    })),
    refundReport: names ? report.refundReport : report.refundReport.map((r) => ({ ...r, customer: 'Customer', reason: '—' })),
    // With no audit entries this list is built from orders, which name the buyer.
    recentActivity: names ? report.recentActivity : report.recentActivity.map((a) => ({ ...a, detail: String(a.detail).split(' — ')[0] })),
  };
}
