// lib/admin/reports.js — the figures behind the admin Dashboard and Analytics pages.
// Both pages read from here, so a number that appears on both is worked out once, the same
// way. Server only.
//
// How things are counted:
//  - A "sale" is an order that is not cancelled, returned or unpaid (UNCOUNTED_STATUSES), the same
//    rule Customers uses for "spent". Revenue is the order total, delivery included.
//  - Days, months and years are Bangladesh calendar days (the shop's time), not the server's.
//  - An order's date is when it was placed.
import AuditLog from '@/models/AuditLog';
import Coupon from '@/models/Coupon';
import Inventory from '@/models/Inventory';
import Order from '@/models/Order';
import Product from '@/models/Product';
import ReturnRequest from '@/models/ReturnRequest';
import User from '@/models/User';
import { couponStatus } from '@/lib/coupons/rules';
import { usageCounts } from '@/lib/coupons/server';
import { guestPipeline, listCustomers } from '@/lib/customers/server';
import { PENDING_STATUSES, UNCOUNTED_STATUSES } from '@/lib/orders/status';
import { dayOf } from '@/utils/dhakaDay';

const TZ = 'Asia/Dhaka';
const SOLD = { status: { $nin: UNCOUNTED_STATUSES } };
const placedAt = { $ifNull: ['$placedAt', '$createdAt'] };
const toNumber = (field) => ({ $toDouble: { $ifNull: [field, 0] } });
// Money is stored as Decimal128; its text is the number.
const round = (value) => Math.round((Number(String(value ?? 0)) || 0) * 100) / 100;
const pad = (n) => String(n).padStart(2, '0');
const dhakaMidnight = (year, month, day = 1) => new Date(`${year}-${pad(month)}-${pad(day)}T00:00:00.000+06:00`);

/** Sales and sign-ups bucketed by day (30), month (12) and year (3), in Bangladesh time. */
const DAYS = 30;
const MONTHS = 12;
const YEARS = 3;

function bucketKeys(now) {
  const [year, month] = dayOf(now).split('-').map(Number);
  return {
    year,
    daily: Array.from({ length: DAYS }, (_, i) => dayOf(new Date(now.getTime() - (DAYS - 1 - i) * 86_400_000))),
    monthly: Array.from({ length: MONTHS }, (_, i) => {
      const d = new Date(Date.UTC(year, month - 1 - (MONTHS - 1 - i), 1));
      return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
    }),
    yearly: Array.from({ length: YEARS }, (_, i) => String(year - (YEARS - 1 - i))),
  };
}

const labelFormats = {
  daily: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
  monthly: new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
};
const labelOf = (period, key) => (period === 'yearly' ? key : labelFormats[period].format(new Date(`${period === 'monthly' ? `${key}-01` : key}T00:00:00Z`)));

const byFormat = { daily: '%Y-%m-%d', monthly: '%Y-%m', yearly: '%Y' };
const facetOf = (accumulators) =>
  Object.fromEntries(Object.entries(byFormat).map(([period, format]) => [period, [{ $group: { _id: { $dateToString: { format, date: '$_at', timezone: TZ } }, ...accumulators } }]]));

export async function salesSeries(now = new Date()) {
  const keys = bucketKeys(now);
  const since = dhakaMidnight(keys.year - (YEARS - 1), 1);

  const [[sales], [signups], [guests]] = await Promise.all([
    Order.aggregate([
      { $match: { ...SOLD, $or: [{ placedAt: { $gte: since } }, { placedAt: null, createdAt: { $gte: since } }] } },
      { $addFields: { _at: placedAt } },
      { $facet: facetOf({ revenue: { $sum: toNumber('$grandTotal') }, orders: { $sum: 1 }, discounts: { $sum: toNumber('$discountTotal') } }) },
    ]),
    User.aggregate([{ $match: { createdAt: { $gte: since } } }, { $addFields: { _at: '$createdAt' } }, { $facet: facetOf({ n: { $sum: 1 } }) }]),
    // A guest is new in the month of their first order, the same person Customers shows once.
    Order.aggregate([...guestPipeline, { $match: { joined: { $gte: since } } }, { $addFields: { _at: '$joined' } }, { $facet: facetOf({ n: { $sum: 1 } }) }]),
  ]);

  const series = {};
  for (const period of Object.keys(byFormat)) {
    const sold = new Map(sales[period].map((row) => [row._id, row]));
    const newUsers = new Map(signups[period].map((row) => [row._id, row.n]));
    const newGuests = new Map(guests[period].map((row) => [row._id, row.n]));
    series[period] = keys[period].map((key, i, all) => ({
      label: labelOf(period, key),
      revenue: round(sold.get(key)?.revenue),
      orders: sold.get(key)?.orders || 0,
      discounts: round(sold.get(key)?.discounts),
      newCustomers: (newUsers.get(key) || 0) + (newGuests.get(key) || 0),
      provisional: i === all.length - 1, // the current day, month or year is not finished
    }));
  }
  return series;
}

/** This month so far, against the same stretch of last month (so a half month is not set against a whole one). */
export async function monthComparison(now = new Date()) {
  const [year, month] = dayOf(now).split('-').map(Number);
  const startThis = dhakaMidnight(year, month);
  const last = new Date(Date.UTC(year, month - 2, 1));
  const startLast = dhakaMidnight(last.getUTCFullYear(), last.getUTCMonth() + 1);
  const lastEnd = new Date(Math.min(startThis.getTime(), startLast.getTime() + (now.getTime() - startThis.getTime())));
  const sum = { $group: { _id: null, revenue: { $sum: toNumber('$grandTotal') }, orders: { $sum: 1 } } };

  const [found] = await Order.aggregate([
    { $match: { ...SOLD, $or: [{ placedAt: { $gte: startLast } }, { placedAt: null, createdAt: { $gte: startLast } }] } },
    { $addFields: { _at: placedAt } },
    { $facet: { current: [{ $match: { _at: { $gte: startThis } } }, sum], previous: [{ $match: { _at: { $gte: startLast, $lt: lastEnd } } }, sum] } },
  ]);
  const current = found.current[0] || { revenue: 0, orders: 0 };
  const previous = found.previous[0] || { revenue: 0, orders: 0 };
  // No sales last month: there is nothing to compare with, so no percentage is shown.
  const change = (now_, before) => (before > 0 ? Math.round(((now_ - before) / before) * 1000) / 10 : null);
  return {
    revenue: round(current.revenue),
    orders: current.orders,
    revenueChangePct: change(current.revenue, previous.revenue),
    ordersChangePct: change(current.orders, previous.orders),
  };
}

/** Best sellers: by units for the dashboard, by revenue (before discounts and delivery) for analytics. */
export async function topProducts({ by = 'revenue', limit = 5 } = {}) {
  const rows = await Order.aggregate([
    { $match: SOLD },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        units: { $sum: '$items.quantity' },
        revenue: { $sum: { $toDouble: { $ifNull: ['$items.lineTotal', { $multiply: ['$items.unitPrice', '$items.quantity'] }] } } },
        name: { $first: '$items.productNameSnapshot' },
      },
    },
    { $sort: by === 'units' ? { units: -1, revenue: -1, _id: 1 } : { revenue: -1, units: -1, _id: 1 } },
    { $limit: limit },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', pipeline: [{ $project: { name: 1, image: { $first: '$images.url' } } }], as: 'product' } },
  ]);
  return rows.map((row) => ({
    id: String(row._id),
    name: row.product[0]?.name || row.name || 'Product',
    image: row.product[0]?.image || '',
    units: row.units,
    revenue: round(row.revenue),
  }));
}

/** Most viewed products (the shop counts a click each time a product page is opened). */
export async function topClicked(limit = 5) {
  const rows = await Product.find({ status: { $ne: 'Archived' }, clicks: { $gt: 0 } }).sort({ clicks: -1, _id: 1 }).limit(limit).select('name clicks').lean();
  const max = Math.max(...rows.map((p) => p.clicks), 1);
  return rows.map((p) => ({ name: p.name, clicks: p.clicks, percent: Math.round((p.clicks / max) * 100) }));
}

/** The customers who spent most: the very list Customers shows when sorted by spending. */
export async function topCustomers(limit = 6) {
  const { items } = await listCustomers({ sort: 'spent', page: 1, limit: 10 });
  return items
    .filter((c) => c.spent > 0)
    .slice(0, limit)
    .map((c) => ({ name: c.name, contact: c.email || c.phone || '', guest: c.kind === 'guest', orders: c.orders, totalSpent: round(c.spent) }));
}

export async function paymentBreakdown() {
  const rows = await Order.aggregate([
    { $match: SOLD },
    { $group: { _id: { $ifNull: ['$paymentMethod', 'Cash on Delivery'] }, orders: { $sum: 1 }, revenue: { $sum: toNumber('$grandTotal') } } },
    { $sort: { revenue: -1, _id: 1 } },
  ]);
  const total = rows.reduce((sum, row) => sum + row.revenue, 0);
  return rows.map((row) => ({ method: row._id, orders: row.orders, revenue: round(row.revenue), percent: total > 0 ? Math.round((row.revenue / total) * 100) : 0 }));
}

/** "Used" is what Coupons shows (it also limits each coupon); the discount is on sales that stayed. */
export async function couponReport(limit = 20) {
  const [coupons, used, given] = await Promise.all([
    Coupon.find().lean(),
    usageCounts(),
    Order.aggregate([
      { $match: { ...SOLD, couponCode: { $nin: [null, ''] } } },
      { $group: { _id: { $toUpper: '$couponCode' }, discount: { $sum: toNumber('$discountTotal') } } },
    ]),
  ]);
  const discountOf = new Map(given.map((row) => [row._id, row.discount]));
  const rows = coupons.map((c) => {
    const count = used.get(String(c._id)) || 0;
    return {
      code: c.code,
      type: c.discountType === 'percentage' ? 'Percentage' : 'Fixed',
      value: Number(String(c.discountValue)) || 0,
      timesUsed: count,
      totalDiscount: round(discountOf.get(String(c.code).toUpperCase())),
      status: couponStatus({ ...c, used: count }),
    };
  });
  rows.sort((a, b) => b.timesUsed - a.timesUsed || a.code.localeCompare(b.code));
  return { items: rows.slice(0, limit), total: rows.length };
}

export async function refundReport(limit = 20) {
  const [requests, totals] = await Promise.all([
    ReturnRequest.find().sort({ _id: -1 }).limit(limit).populate('order', 'orderId guestName shippingAddressSnapshot.fullName').populate('user', 'name').lean(),
    ReturnRequest.aggregate([{ $group: { _id: '$status', n: { $sum: 1 }, amount: { $sum: toNumber('$refundAmount') } } }]),
  ]);
  const by = new Map(totals.map((row) => [row._id, row]));
  const paidOut = ['Refunded', 'Store Credit Issued'];
  return {
    items: requests.map((r) => ({
      id: String(r._id),
      orderId: r.order?.orderId || r.orderNumber,
      customer: r.user?.name || r.order?.shippingAddressSnapshot?.fullName || r.order?.guestName || 'Customer',
      amount: round(r.refundAmount),
      method: r.refundMethod || '—',
      reason: r.reason,
      status: r.status,
      at: r.createdAt || r._id.getTimestamp(),
    })),
    total: totals.reduce((sum, row) => sum + row.n, 0),
    pending: by.get('Pending Review')?.n || 0,
    paidOutCount: paidOut.reduce((sum, s) => sum + (by.get(s)?.n || 0), 0),
    paidOutAmount: round(paidOut.reduce((sum, s) => sum + (by.get(s)?.amount || 0), 0)),
  };
}

const STATUS_GROUPS = {
  Processing: PENDING_STATUSES,
  Shipped: ['shipped', 'out_for_delivery'],
  Delivered: ['delivered'],
  Cancelled: ['cancelled'],
  Returned: ['returned'],
};

/** Every order, whatever its status, in five groups. They add up to the number of orders. */
export async function orderStatusBreakdown() {
  const rows = await Order.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]);
  const count = new Map(rows.map((row) => [row._id, row.n]));
  return Object.fromEntries(Object.entries(STATUS_GROUPS).map(([group, statuses]) => [group, statuses.reduce((sum, s) => sum + (count.get(s) || 0), 0)]));
}

/**
 * Stock by size. Alerts (low and out of stock) are for products being sold; drafts, archived and
 * coming-soon ones are not run out, they are just not on sale. Totals cover everything not archived.
 */
export async function inventoryReport(threshold) {
  const rows = await Inventory.aggregate([
    { $lookup: { from: 'productvariants', localField: 'variant', foreignField: '_id', as: 'v' } },
    { $unwind: '$v' },
    { $lookup: { from: 'products', localField: 'v.product', foreignField: '_id', pipeline: [{ $project: { name: 1, status: 1 } }], as: 'p' } },
    { $unwind: '$p' },
    { $match: { 'p.status': { $ne: 'Archived' } } },
    { $project: { _id: 0, sku: 1, quantity: { $ifNull: ['$availableQuantity', 0] }, size: '$v.size', name: '$p.name', productStatus: '$p.status' } },
  ]);

  const selling = rows.filter((r) => ['Active', 'Sold Out'].includes(r.productStatus));
  const alerts = selling
    .filter((r) => r.quantity <= threshold)
    .map((r) => ({ name: r.name, size: r.size || '', sku: r.sku, quantity: r.quantity, threshold, status: r.quantity <= 0 ? 'out-of-stock' : 'low-stock' }))
    .sort((a, b) => a.quantity - b.quantity || a.name.localeCompare(b.name));

  return {
    summary: {
      totalSkus: rows.length,
      totalUnits: rows.reduce((sum, r) => sum + r.quantity, 0),
      lowStockCount: alerts.filter((a) => a.status === 'low-stock').length,
      outOfStockCount: alerts.filter((a) => a.status === 'out-of-stock').length,
    },
    alerts,
  };
}

const ACTIVITY_TITLES = { 'order.status_changed': 'Order Status Changed', 'product.created': 'Product Created', 'product.updated': 'Product Updated', 'coupon.created': 'Coupon Created' };

export async function recentActivity(limit = 8) {
  const logs = await AuditLog.find().sort({ createdAt: -1, _id: -1 }).limit(limit).select('action targetEntity targetId newValue createdAt').lean();
  return logs.map((a) => ({
    event: ACTIVITY_TITLES[a.action] || a.action.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    detail: typeof a.newValue?.status === 'string' ? `${a.targetId || 'Order'} changed to ${a.newValue.status}` : `${a.targetEntity}: ${a.targetId || ''}`,
    at: a.createdAt || a._id.getTimestamp(),
  }));
}

export async function recentOrders({ limit = 6, showNames }) {
  const orders = await Order.find()
    .sort({ placedAt: -1, _id: -1 })
    .limit(limit)
    .select('orderId guestName shippingAddressSnapshot.fullName paymentMethod status placedAt createdAt grandTotal user')
    .populate('user', 'name')
    .lean();
  return orders.map((o) => ({
    orderId: o.orderId,
    customerName: showNames ? o.shippingAddressSnapshot?.fullName || o.guestName || o.user?.name || 'Customer' : 'Customer',
    paymentMethod: o.paymentMethod || 'Cash on Delivery',
    status: o.status || 'placed',
    createdAt: o.placedAt || o.createdAt,
    total: round(o.grandTotal),
  }));
}

export const pendingOrderCount = () => Order.countDocuments({ status: { $in: PENDING_STATUSES } });
