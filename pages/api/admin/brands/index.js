// Brands, a page at a time: ?search&status&page&limit. POST creates one.
import Brand from '@/models/Brand';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseBrandInput, slugOf } from '@/lib/catalog/schema';
import { brandCounts, nameTaken, toBrand } from '@/lib/catalog/server';
import { isOwnImage } from '@/lib/media/ownImage';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');
const SAME = { locale: 'en', strength: 2 };

export default adminRoute('Brands', {
  async GET(req, res) {
    const status = param(req.query.status);
    if (status && !['Active', 'Inactive'].includes(status)) throw new HttpError(400, 'Unknown status.');
    const search = param(req.query.search).slice(0, 100);

    const match = {};
    if (status) match.isActive = status === 'Active';
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      match.$or = [{ name: pattern }, { description: pattern }, { slug: pattern }];
    }

    const [total, active, all] = await Promise.all([Brand.countDocuments(match), Brand.countDocuments({ isActive: true }), Brand.countDocuments()]);
    const { page, pageSize, totalPages, start } = pageWindow(req.query, total);
    const brands = await Brand.find(match).collation(SAME).sort({ name: 1 }).skip(start).limit(pageSize).lean();
    const counts = await brandCounts(brands.map((b) => b._id));

    return res.status(200).json({
      items: brands.map((b) => toBrand(b, counts.get(String(b._id)) || 0)),
      total, page, pageSize, totalPages, all, active, inactive: all - active,
    });
  },

  async POST(req, res, session) {
    const { values, errors } = parseBrandInput(req.body, { allowedLogo: isOwnImage });
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
    const slug = slugOf(values.name);
    if ((await nameTaken(Brand, values.name)) || (await Brand.exists({ slug }))) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A brand with this name already exists.' });

    try {
      const brand = await Brand.create({ ...values, slug });
      await recordAudit(session, 'brand.created', 'Brand', brand.slug, null, { name: brand.name, isActive: brand.isActive });
      return res.status(201).json(toBrand(brand.toObject()));
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A brand with this name already exists.' });
      throw err;
    }
  },
});
