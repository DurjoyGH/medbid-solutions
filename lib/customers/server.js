// lib/customers/server.js — the admin's view of customers: people with an
// account, and guests (who are found from their orders). One row per person.
import mongoose from 'mongoose';
import Address from '@/models/Address';
import CouponUsage from '@/models/CouponUsage';
import Order from '@/models/Order';
import Review from '@/models/Review';
import User from '@/models/User';
import { HttpError } from '@/lib/api/adminRoute';
import { UNCOUNTED_STATUSES } from '@/lib/orders/status';
import { normalizePreferences } from '@/lib/notifications/preferences';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

// Orders that did not (or will not) bring in money do not count as spending.
const NOT_SPENT = UNCOUNTED_STATUSES;
const GUEST_PREFIX = 'g_';
const DETAIL_ORDERS = 10;

const toNumber = (field) => ({ $toDouble: { $ifNull: [field, 0] } });
const at = { $ifNull: ['$placedAt', '$createdAt'] };
const spentOf = { $cond: [{ $in: ['$status', NOT_SPENT] }, 0, toNumber('$grandTotal')] };
const money = (value) => Number(String(value ?? 0)) || 0;

/** The first of these that has some text, as a string. */
const firstText = (...fields) =>
  fields.reduceRight(
    (rest, field) => ({
      $cond: [{ $gt: [{ $strLenCP: { $convert: { input: field, to: 'string', onError: '', onNull: '' } } }, 0] }, { $convert: { input: field, to: 'string', onError: '', onNull: '' } }, rest],
    }),
    ''
  );

// A guest has no account, so one person is told apart by phone, else email, else the order itself.
const guestFields = {
  _phone: { $trim: { input: firstText('$guestPhone', '$shippingAddressSnapshot.phone', '$altPhone', '$whatsapp') } },
  _email: { $toLower: { $trim: { input: firstText('$guestEmail', '$customerEmail', '$shippingAddressSnapshot.email') } } },
};
const guestKey = {
  $let: {
    vars: { digits: { $replaceAll: { input: { $replaceAll: { input: '$_phone', find: ' ', replacement: '' } }, find: '-', replacement: '' } } },
    in: { $cond: [{ $gt: [{ $strLenCP: '$$digits' }, 0] }, '$$digits', { $cond: [{ $gt: [{ $strLenCP: '$_email' }, 0] }, '$_email', '$orderId'] }] },
  },
};

export const guestPipeline = [
  { $match: { user: null } },
  { $addFields: { ...guestFields, _at: at } },
  { $addFields: { _key: guestKey } },
  { $sort: { _at: -1 } },
  {
    $group: {
      _id: '$_key',
      name: { $first: firstText('$shippingAddressSnapshot.fullName', '$guestName') },
      email: { $first: '$_email' },
      phone: { $first: '$_phone' },
      joined: { $min: '$_at' },
      lastOrderAt: { $max: '$_at' },
      orders: { $sum: 1 },
      spent: { $sum: spentOf },
    },
  },
  {
    $project: {
      _id: 0,
      id: { $concat: [GUEST_PREFIX, '$_id'] },
      kind: { $literal: 'guest' },
      name: { $cond: [{ $gt: [{ $strLenCP: '$name' }, 0] }, '$name', 'Guest customer'] },
      email: 1, phone: 1, joined: 1, lastOrderAt: 1, orders: 1, spent: 1,
    },
  },
];

const accountPipeline = [
  { $project: { name: 1, email: 1, phone: 1, image: 1, isVerified: 1, createdAt: 1, lastLogin: 1 } },
  {
    $lookup: {
      from: 'orders',
      localField: '_id',
      foreignField: 'user',
      pipeline: [{ $group: { _id: null, orders: { $sum: 1 }, spent: { $sum: spentOf }, lastOrderAt: { $max: at } } }],
      as: 's',
    },
  },
  {
    $project: {
      _id: 0,
      id: { $toString: '$_id' },
      kind: { $literal: 'account' },
      name: 1, email: { $ifNull: ['$email', ''] }, phone: { $ifNull: ['$phone', ''] }, image: { $ifNull: ['$image', ''] },
      isVerified: { $ifNull: ['$isVerified', false] },
      joined: '$createdAt',
      lastLogin: { $ifNull: ['$lastLogin', null] },
      orders: { $ifNull: [{ $first: '$s.orders' }, 0] },
      spent: { $ifNull: [{ $first: '$s.spent' }, 0] },
      lastOrderAt: { $ifNull: [{ $first: '$s.lastOrderAt' }, null] },
    },
  },
];

const SORTS = {
  newest: { joined: -1, id: -1 },
  orders: { orders: -1, joined: -1, id: -1 },
  spent: { spent: -1, joined: -1, id: -1 },
};

function searchMatch(term) {
  if (!term) return null;
  const clauses = [{ name: new RegExp(escapeRegex(term), 'i') }, { email: new RegExp(escapeRegex(term), 'i') }];
  // A phone number is found however it was typed: 017 12-34… or 01712….
  const digits = term.replace(/\D/g, '');
  if (/^[\d\s+()-]+$/.test(term) && digits.length >= 3) clauses.push({ phone: new RegExp(digits.split('').join('[-\\s]*')) });
  else clauses.push({ phone: new RegExp(escapeRegex(term), 'i') });
  return { $or: clauses };
}

/** One page of customers: ?search&type&verified&sort&page&limit */
export async function listCustomers({ search = '', type = '', verified = '', sort = 'newest', page, limit }) {
  const filters = [];
  if (type === 'account' || type === 'guest') filters.push({ kind: type });
  if (verified === 'verified') filters.push({ kind: 'account', isVerified: true });
  if (verified === 'unverified') filters.push({ kind: 'account', isVerified: false });
  const filter = filters.length ? { $and: filters } : {};

  const stages = [...accountPipeline, { $unionWith: { coll: 'orders', pipeline: guestPipeline } }];
  const found = searchMatch(search);
  if (found) stages.push({ $match: found });

  // Totals are taken before the page is cut, so the paging is exact.
  const [counted] = await User.aggregate([
    ...stages,
    { $facet: { kinds: [{ $group: { _id: '$kind', n: { $sum: 1 } } }], total: [{ $match: filter }, { $count: 'n' }] } },
  ]).allowDiskUse(true);
  const total = counted.total[0]?.n || 0;
  const window = pageWindow({ page, limit }, total);

  const items = total
    ? await User.aggregate([...stages, { $match: filter }, { $sort: SORTS[sort] || SORTS.newest }, { $skip: window.start }, { $limit: window.pageSize }]).allowDiskUse(true)
    : [];
  const kinds = Object.fromEntries(counted.kinds.map((k) => [k._id, k.n]));

  return {
    items,
    total,
    page: window.page,
    pageSize: window.pageSize,
    totalPages: window.totalPages,
    counts: { account: kinds.account || 0, guest: kinds.guest || 0 },
  };
}

// ─── One customer ────────────────────────────────────────────────────────────

const orderRow = (order) => ({
  orderId: order.orderId,
  date: order.placedAt || order.createdAt,
  status: order.status,
  amount: money(order.grandTotal),
  payment: order.paymentMethod || '',
  coupon: order.couponCode || '',
  items: (order.items || []).map((item) => ({ name: item.productNameSnapshot || 'Item', quantity: item.quantity })),
});

function summarize(orders) {
  const counted = orders.filter((o) => !NOT_SPENT.includes(o.status));
  const spent = counted.reduce((sum, o) => sum + money(o.grandTotal), 0);
  const dates = orders.map((o) => new Date(o.placedAt || o.createdAt).getTime());
  return {
    orders: orders.length,
    spent,
    average: counted.length ? Math.round(spent / counted.length) : 0,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
    returned: orders.filter((o) => o.status === 'returned').length,
    firstOrderAt: dates.length ? new Date(Math.min(...dates)) : null,
    lastOrderAt: dates.length ? new Date(Math.max(...dates)) : null,
    coupons: [...new Set(orders.map((o) => o.couponCode).filter(Boolean))],
  };
}

const ORDER_FIELDS = 'orderId placedAt createdAt status grandTotal paymentMethod couponCode items.productNameSnapshot items.quantity';

const addressRow = (a) => ({
  label: a.label || '',
  name: a.recipientName || '',
  phone: a.phone || '',
  lines: [a.addressLine1, a.addressLine2].filter(Boolean),
  place: [a.area, a.zone, a.city, a.district, a.postalCode].filter(Boolean).join(', '),
  isDefault: Boolean(a.isDefault),
});

const SIGN_IN = { google: 'Google', facebook: 'Facebook' };

async function accountDetail(id, orderPage) {
  const user = await User.findById(id).select('name email phone image isVerified createdAt lastLogin oauthAccounts.provider notificationPreferences').lean();
  if (!user) throw new HttpError(404, 'Customer not found.');

  const [addresses, orders, reviews, usages] = await Promise.all([
    Address.find({ user: user._id }).sort({ isDefault: -1, createdAt: -1 }).lean(),
    Order.find({ user: user._id }).select(ORDER_FIELDS).sort({ placedAt: -1, createdAt: -1 }).lean(),
    Review.countDocuments({ user: user._id }),
    CouponUsage.countDocuments({ user: user._id }),
  ]);
  const window = pageWindow({ page: orderPage, limit: DETAIL_ORDERS }, orders.length);
  const providers = (user.oauthAccounts || []).map((a) => SIGN_IN[a.provider] || a.provider);

  return {
    customer: {
      id: String(user._id),
      kind: 'account',
      name: user.name,
      email: user.email || '',
      phone: user.phone || '',
      image: user.image || '',
      isVerified: Boolean(user.isVerified),
      joined: user.createdAt,
      lastLogin: user.lastLogin || null,
      signIn: providers.length ? providers : ['Email and password'],
      emails: normalizePreferences(user.notificationPreferences),
      reviews,
      couponUses: usages,
    },
    stats: summarize(orders),
    addresses: addresses.map(addressRow),
    orders: { items: orders.slice(window.start, window.start + window.pageSize).map(orderRow), total: orders.length, page: window.page, pageSize: window.pageSize, totalPages: window.totalPages },
  };
}

async function guestDetail(key, orderPage) {
  const ids = await Order.aggregate([
    { $match: { user: null } },
    { $addFields: guestFields },
    { $addFields: { _key: guestKey } },
    { $match: { _key: key } },
    { $project: { _id: 1 } },
  ]);
  if (!ids.length) throw new HttpError(404, 'Customer not found.');

  const orders = await Order.find({ _id: { $in: ids.map((o) => o._id) } }).select(`${ORDER_FIELDS} guestName guestPhone guestEmail customerEmail shippingAddressSnapshot`).sort({ placedAt: -1, createdAt: -1 }).lean();
  const latest = orders[0];
  const snap = latest.shippingAddressSnapshot || {};

  const seen = new Set();
  const addresses = [];
  for (const o of orders) {
    const s = o.shippingAddressSnapshot || {};
    const row = { label: 'Delivery address', name: s.fullName || '', phone: s.phone || '', lines: [s.address].filter(Boolean), place: [s.area, s.zone, s.city].filter(Boolean).join(', '), isDefault: false };
    const signature = `${row.lines.join()}|${row.place}`;
    if (!row.lines.length || seen.has(signature)) continue;
    seen.add(signature);
    addresses.push(row);
  }

  const stats = summarize(orders);
  const window = pageWindow({ page: orderPage, limit: DETAIL_ORDERS }, orders.length);
  return {
    customer: {
      id: `${GUEST_PREFIX}${key}`,
      kind: 'guest',
      name: snap.fullName || latest.guestName || 'Guest customer',
      email: latest.guestEmail || latest.customerEmail || snap.email || '',
      phone: latest.guestPhone || snap.phone || '',
      image: '',
      isVerified: false,
      joined: stats.firstOrderAt,
      lastLogin: null,
      signIn: [],
      emails: null,
      reviews: 0,
      couponUses: stats.coupons.length,
    },
    stats,
    addresses,
    orders: { items: orders.slice(window.start, window.start + window.pageSize).map(orderRow), total: orders.length, page: window.page, pageSize: window.pageSize, totalPages: window.totalPages },
  };
}

/** `id` is an account id, or "g_" and a guest's key. */
export async function getCustomer(id, orderPage) {
  if (typeof id !== 'string' || !id) throw new HttpError(404, 'Customer not found.');
  if (id.startsWith(GUEST_PREFIX)) return guestDetail(id.slice(GUEST_PREFIX.length), orderPage);
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Customer not found.');
  return accountDetail(id, orderPage);
}
