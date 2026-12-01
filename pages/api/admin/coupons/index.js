// Coupons, a page at a time: ?search&status&page&limit. POST creates one.
import Coupon from '@/models/Coupon';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseCouponInput } from '@/lib/coupons/rules';
import { toCoupon, usageCounts } from '@/lib/coupons/server';
import { pageWindow } from '@/utils/pagination';

const STATUSES = ['Active', 'Scheduled', 'Expired', 'Exhausted', 'Inactive'];
// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');

export default adminRoute('Coupons & Discounts', {
  async GET(req, res) {
    const status = param(req.query.status);
    if (status && !STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');
    const search = param(req.query.search).slice(0, 100).toLowerCase();

    // A shop has hundreds of coupons at most; each one's state depends on its
    // usage, so the state is worked out here and the page is cut afterwards.
    const [coupons, used] = await Promise.all([Coupon.find().sort({ _id: -1 }).lean(), usageCounts()]);
    const all = coupons.map((coupon) => toCoupon(coupon, used.get(String(coupon._id)) || 0));

    const counts = Object.fromEntries(STATUSES.map((s) => [s, all.filter((c) => c.effectiveStatus === s).length]));
    const matched = all.filter(
      (c) => (!status || c.effectiveStatus === status) && (!search || c.code.toLowerCase().includes(search) || c.description.toLowerCase().includes(search))
    );

    const { page, pageSize, totalPages, start } = pageWindow(req.query, matched.length);
    return res.status(200).json({ items: matched.slice(start, start + pageSize), total: matched.length, totalPages, page, pageSize, counts, all: all.length });
  },

  async POST(req, res, session) {
    const { values, errors } = parseCouponInput(req.body);
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

    if (await Coupon.exists({ code: values.code })) throw new HttpError(409, 'Please fix the highlighted fields.', { code: 'This coupon code already exists.' });
    try {
      const coupon = await Coupon.create(values);
      await recordAudit(session, 'coupon.created', 'Coupon', coupon.code, null, {
        type: values.discountType, value: values.discountValue, minOrder: values.minOrderValue, validUntil: values.validUntil, active: values.isActive,
      });
      return res.status(201).json(toCoupon(coupon.toObject(), 0));
    } catch (err) {
      // Two admins saving the same code at once: the database refuses the second.
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { code: 'This coupon code already exists.' });
      throw err;
    }
  },
});
