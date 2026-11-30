// Contact messages, a page at a time: ?search&status&page&limit
import ContactInquiry from '@/models/ContactInquiry';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { INQUIRY_STATUSES } from '@/lib/contact/schema';
import { INQUIRY_POPULATE, toInquiry } from '@/lib/contact/server';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');

export default adminRoute('Contact Inquiries', {
  async GET(req, res) {
    const status = param(req.query.status);
    if (status && !INQUIRY_STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');

    const match = status ? { status } : {};
    const search = param(req.query.search).slice(0, 100);
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      match.$or = [{ name: pattern }, { email: pattern }, { subject: pattern }, { phone: pattern }];
    }

    const [total, grouped] = await Promise.all([
      ContactInquiry.countDocuments(match),
      ContactInquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);
    const { page, pageSize, totalPages, start } = pageWindow(req.query, total);

    const inquiries = await ContactInquiry.find(match)
      .sort({ createdAt: -1, _id: -1 })
      .skip(start)
      .limit(pageSize)
      .populate(INQUIRY_POPULATE)
      .lean();

    const counts = Object.fromEntries(INQUIRY_STATUSES.map((s) => [s, grouped.find((g) => g._id === s)?.count || 0]));
    return res.status(200).json({ items: inquiries.map(toInquiry), total, totalPages, page, pageSize, counts });
  },
});
