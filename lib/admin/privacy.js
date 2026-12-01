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
      contact: contacts ? c.contact : '',
    })),
    refundReport: {
      ...report.refundReport,
      items: names ? report.refundReport.items : report.refundReport.items.map((r) => ({ ...r, customer: 'Customer', reason: '—' })),
    },
  };
}
