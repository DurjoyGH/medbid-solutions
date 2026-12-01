// Edits (PUT) or deletes (DELETE) one coupon.
import Coupon from '@/models/Coupon';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseCouponInput } from '@/lib/coupons/rules';
import { findCoupon, toCoupon, usedCount } from '@/lib/coupons/server';

const summary = (coupon) => ({
  code: coupon.code,
  type: coupon.discountType,
  value: Number(String(coupon.discountValue)),
  minOrder: Number(String(coupon.minOrderValue)),
  limit: coupon.maxUsageTotal,
  perCustomer: coupon.maxUsagePerCustomer,
  validFrom: coupon.validFrom,
  validUntil: coupon.validUntil,
  active: coupon.isActive,
});

export default adminRoute('Coupons & Discounts', {
  async PUT(req, res, session) {
    const before = await findCoupon(req.query.id);
    const { values, errors } = parseCouponInput(req.body, { keepCode: before.code });
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

    const used = await usedCount(before);
    // The code is on emails and in carts, and orders refer to it.
    if (values.code !== before.code && (used > 0 || before.announcedAt)) {
      throw new HttpError(400, 'Please fix the highlighted fields.', { code: 'The code cannot be changed after the coupon has been used or announced. Create a new coupon instead.' });
    }
    if (values.code !== before.code && (await Coupon.exists({ code: values.code }))) {
      throw new HttpError(409, 'Please fix the highlighted fields.', { code: 'This coupon code already exists.' });
    }
    // Saving again must not move the start of a coupon that is already running.
    if (!req.body.validFrom && before.validFrom) values.validFrom = before.validFrom;

    try {
      const after = await Coupon.findByIdAndUpdate(before._id, { $set: values }, { new: true, runValidators: true }).lean();
      if (!after) throw new HttpError(404, 'Coupon not found.');
      await recordAudit(session, 'coupon.updated', 'Coupon', after.code, summary(before), summary(after));
      return res.status(200).json(toCoupon(after, used));
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { code: 'This coupon code already exists.' });
      throw err;
    }
  },

  async DELETE(req, res, session) {
    const coupon = await findCoupon(req.query.id);
    // Orders and reports refer to a coupon that has been used: turn it off instead.
    if ((await usedCount(coupon)) > 0) {
      throw new HttpError(409, 'This coupon has been used, so it cannot be deleted. Set it to Inactive instead.');
    }
    await Coupon.deleteOne({ _id: coupon._id });
    await recordAudit(session, 'coupon.deleted', 'Coupon', coupon.code, summary(coupon), null);
    return res.status(200).json({ message: 'Coupon deleted.' });
  },
});
