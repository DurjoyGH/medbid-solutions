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
  placed: 'bg-yellow-100 text-yellow-900 border border-yellow-300',
  Placed: 'bg-yellow-100 text-yellow-900 border border-yellow-300',
  confirmed: 'bg-blue-100 text-blue-900 border border-blue-300',
  Confirmed: 'bg-blue-100 text-blue-900 border border-blue-300',
  processing: 'bg-amber-100 text-amber-900 border border-amber-300',
  Processing: 'bg-amber-100 text-amber-900 border border-amber-300',
  shipped: 'bg-indigo-100 text-indigo-900 border border-indigo-300',
  Shipped: 'bg-indigo-100 text-indigo-900 border border-indigo-300',
  out_for_delivery: 'bg-purple-100 text-purple-900 border border-purple-300',
  'Out for Delivery': 'bg-purple-100 text-purple-900 border border-purple-300',
  delivered: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
  Delivered: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
  cancelled: 'bg-rose-100 text-rose-900 border border-rose-300',
  Cancelled: 'bg-rose-100 text-rose-900 border border-rose-300',
  returned: 'bg-slate-100 text-slate-900 border border-slate-300',
  Returned: 'bg-slate-100 text-slate-900 border border-slate-300',
};

// SRS FR-011 lists the full order lifecycle as: Placed, Confirmed,
// Processing, Shipped, Out for Delivery, Delivered, Cancelled/Returned.
// models/Order.js's enum currently only covers Processing/Shipped/
// Delivered/Cancelled/Returned (5 of 7) — expanding it to the full
// vocabulary is a Step 2 (Database) schema change that also touches admin
// order-status-update logic, so it's flagged here rather than done today.
