// data/admin/auditLogsData.js
// Mock audit data (Step 1 — Frontend), split into two genuinely different
// categories per FR-022:
//
// 1. Login Activity — shaped exactly like the REAL models/LoginActivity
//    schema (user, email, ipAddress, browser, os, deviceType, success,
//    reason, createdAt), which already gets written to on every admin login
//    attempt via the logActivity() helper in [...nextauth].js. This tab is
//    the lowest-effort one to make real in Step 3 — it just needs a GET
//    endpoint reading a model that already exists and is already populated.
//
// 2. Action Audit Log — the broader admin_audit_logs concept from the DB
//    Design doc (admin_user_id, action, source_service, target_entity,
//    target_id, previous_value, new_value, created_at). No real model
//    exists for this yet — entries below reference the same order/coupon/
//    return/role actions built on earlier admin pages, so this reads as a
//    believable aggregate rather than disconnected fabricated data.

export const initialLoginActivity = [
  { id: 'la1', email: 'rafiq@medbidsolutions.com', ipAddress: '103.94.xxx.12', browser: 'Chrome', os: 'Windows', deviceType: 'Desktop', success: true, reason: '', createdAt: '2026-09-06T09:00:00Z' },
  { id: 'la2', email: 'nusrat.admin@medbidsolutions.com', ipAddress: '103.94.xxx.45', browser: 'Safari', os: 'iOS', deviceType: 'Mobile', success: true, reason: '', createdAt: '2026-09-05T15:00:00Z' },
  { id: 'la3', email: 'farhan.editor@medbidsolutions.com', ipAddress: '103.94.xxx.88', browser: 'Chrome', os: 'MacOS', deviceType: 'Desktop', success: true, reason: '', createdAt: '2026-09-04T11:00:00Z' },
  { id: 'la4', email: 'shafin.viewer@medbidsolutions.com', ipAddress: '103.94.xxx.21', browser: 'Firefox', os: 'Windows', deviceType: 'Desktop', success: false, reason: 'Incorrect password', createdAt: '2026-09-04T08:30:00Z' },
  { id: 'la5', email: 'shafin.viewer@medbidsolutions.com', ipAddress: '103.94.xxx.21', browser: 'Firefox', os: 'Windows', deviceType: 'Desktop', success: false, reason: 'Incorrect password', createdAt: '2026-09-04T08:31:00Z' },
  { id: 'la6', email: 'unknown.user@gmail.com', ipAddress: '45.132.xxx.7', browser: 'Chrome', os: 'Linux', deviceType: 'Desktop', success: false, reason: 'No account found', createdAt: '2026-09-03T22:14:00Z' },
  { id: 'la7', email: 'rafiq@medbidsolutions.com', ipAddress: '103.94.xxx.12', browser: 'Chrome', os: 'Windows', deviceType: 'Desktop', success: true, reason: '', createdAt: '2026-09-02T09:05:00Z' },
];

export const initialActionLogs = [
  {
    id: 'al1', adminName: 'Admin (Rafiq)', action: 'order.status_changed', targetEntity: 'Order', targetId: 'ORD-260895',
    previousValue: { status: 'Processing' }, newValue: { status: 'Shipped' }, createdAt: '2026-09-05T18:05:00Z',
  },
  {
    id: 'al2', adminName: 'Admin (You)', action: 'coupon.created', targetEntity: 'Coupon', targetId: 'WINTER2026',
    previousValue: null, newValue: { type: 'Percentage', value: 12, validFrom: '2026-11-01', validUntil: '2026-12-15' }, createdAt: '2026-09-06T10:12:00Z',
  },
  {
    id: 'al3', adminName: 'Admin (Nusrat)', action: 'return.approved', targetEntity: 'ReturnRequest', targetId: 'RET-0006',
    previousValue: { status: 'Pending Review' }, newValue: { status: 'Approved', refundMethod: 'Bank Transfer' }, createdAt: '2026-09-04T09:00:00Z',
  },
  {
    id: 'al4', adminName: 'Admin (You)', action: 'role.updated', targetEntity: 'Role', targetId: 'editor',
    previousValue: { permissions: ['Dashboard', 'Products'] }, newValue: { permissions: ['Dashboard', 'Products', 'Categories', 'Brands'] }, createdAt: '2026-09-03T13:40:00Z',
  },
  {
    id: 'al5', adminName: 'Admin (Rafiq)', action: 'product.updated', targetEntity: 'Product', targetId: 'MB-ELC-005',
    previousValue: { price: 65000 }, newValue: { price: 62000 }, createdAt: '2026-09-02T16:20:00Z',
  },
  {
    id: 'al6', adminName: 'Admin (Nusrat)', action: 'order.status_changed', targetEntity: 'Order', targetId: 'ORD-260888',
    previousValue: { status: 'Processing' }, newValue: { status: 'Cancelled' }, createdAt: '2026-09-01T11:50:00Z',
  },
  {
    id: 'al7', adminName: 'Admin (You)', action: 'account.locked', targetEntity: 'AdminUser', targetId: 'shafin.viewer@medbidsolutions.com',
    previousValue: { status: 'Active' }, newValue: { status: 'Locked' }, createdAt: '2026-08-30T14:00:00Z',
  },
  {
    id: 'al8', adminName: 'Admin (Rafiq)', action: 'return.rejected', targetEntity: 'ReturnRequest', targetId: 'RET-0004',
    previousValue: { status: 'Pending Review' }, newValue: { status: 'Rejected' }, createdAt: '2026-08-20T11:00:00Z',
  },
];

export const ACTION_CATEGORIES = ['order', 'coupon', 'return', 'role', 'product', 'account'];
