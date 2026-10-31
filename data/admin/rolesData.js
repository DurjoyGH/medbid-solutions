// data/admin/rolesData.js
// Mock roles & admin accounts (Step 1 — Frontend). Real persistence needs
// the DB Design doc's roles/permissions/role_permissions tables (Step 2)
// and a dynamic RBAC check in middleware.js (Step 3) — today, middleware.js
// only recognizes 4 hardcoded subRole values, so only those 4 seeded roles
// below have any real effect; anything created here is a preview of the
// target system.

// One entry per real admin page, grouped exactly like AdminLayout's sidebar.
export const PERMISSION_GROUPS = [
  { group: 'Overview', items: ['Dashboard', 'Analytics & Reports'] },
  { group: 'Catalog', items: ['Products', 'Bulk Import', 'Categories', 'Brands', 'Size Guide Templates'] },
  { group: 'Commerce', items: ['Orders', 'Returns & Refunds', 'Customers', 'Coupons & Discounts'] },
  { group: 'Content & Marketing', items: ['Homepage & Banners', 'Blog', 'Policies & FAQs', 'Contact Inquiries'] },
  { group: 'System', items: ['Admin Accounts & Roles', 'Audit Logs', 'Settings'] },
];

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) => g.items);

export const initialRoles = [
  {
    id: 'super_admin',
    name: 'Super Admin',
    description: 'Full, unrestricted access to every admin module.',
    isSystemRole: true,
    permissions: [...ALL_PERMISSIONS],
  },
  {
    id: 'editor',
    name: 'Editor',
    description: 'Manages catalog and content — no access to orders, customers, or system settings.',
    isSystemRole: true,
    permissions: ['Dashboard', 'Analytics & Reports', 'Products', 'Categories', 'Brands', 'Size Guide Templates', 'Homepage & Banners', 'Blog', 'Policies & FAQs', 'Contact Inquiries'],
  },
  {
    id: 'order_manager',
    name: 'Order Manager',
    description: 'Handles orders, returns, and customer support — no catalog or system access.',
    isSystemRole: true,
    permissions: ['Dashboard', 'Analytics & Reports', 'Orders', 'Returns & Refunds', 'Customers'],
  },
  {
    id: 'viewer',
    name: 'Viewer',
    description: 'Read-only access to reporting, for stakeholders who don\'t need to make changes.',
    isSystemRole: true,
    permissions: ['Dashboard', 'Analytics & Reports'],
  },
];

export const initialAdminAccounts = [
  { id: 'a1', name: 'Rafiq Ahmed', email: 'rafiq@medbidsolutions.com', role: 'super_admin', status: 'Active', lastLogin: '2026-09-06T09:00:00Z', createdAt: '2025-01-10' },
  { id: 'a2', name: 'Nusrat Jahan', email: 'nusrat.admin@medbidsolutions.com', role: 'order_manager', status: 'Active', lastLogin: '2026-09-05T15:00:00Z', createdAt: '2025-04-02' },
  { id: 'a3', name: 'Farhan Kabir', email: 'farhan.editor@medbidsolutions.com', role: 'editor', status: 'Active', lastLogin: '2026-09-04T11:00:00Z', createdAt: '2025-08-18' },
  { id: 'a4', name: 'Shafin Reza', email: 'shafin.viewer@medbidsolutions.com', role: 'viewer', status: 'Locked', lastLogin: '2026-08-20T10:00:00Z', createdAt: '2026-02-14' },
];
