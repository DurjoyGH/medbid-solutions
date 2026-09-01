export const mockUser = {
  id: 'u01',
  name: 'Tahmid Rahman',
  email: 'tahmid.rahman@email.com',
  phone: '01712345678',
  avatar: null,
  initials: 'TR',
  memberSince: 'January 2024',
  lastLogin: 'June 28, 2026 at 08:32 AM',
  status: 'Active',
  addresses: [],
};

export const mockOrders = [];

// FIX: previously keyed by {green, amber, red} while every call site looks
// this up by the actual order status string (STATUS_STYLES[order.status]) —
// meaning every status badge site-wide rendered with no styling at all.
// Now keyed to match models/Order.js's real status enum exactly, including
// 'Returned' which had no styling (or timeline handling) before.
export const STATUS_STYLES = {
  Processing: 'bg-amber-100 text-amber-800',
  Shipped: 'bg-blue-100 text-blue-800',
  Delivered: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800',
  Returned: 'bg-purple-100 text-purple-800',
};

// SRS FR-011 lists the full order lifecycle as: Placed, Confirmed,
// Processing, Shipped, Out for Delivery, Delivered, Cancelled/Returned.
// models/Order.js's enum currently only covers Processing/Shipped/
// Delivered/Cancelled/Returned (5 of 7) — expanding it to the full
// vocabulary is a Step 2 (Database) schema change that also touches admin
// order-status-update logic, so it's flagged here rather than done today.
