// Size / spec templates, a page at a time: ?search&category&page&limit. POST creates one.
import SizeGuide from '@/models/SizeGuide';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseGuideInput } from '@/lib/sizeGuides/schema';
import { categoryOptions, nameTaken, summary, toGuide } from '@/lib/sizeGuides/server';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');

export default adminRoute('Size Guide Templates', {
  async GET(req, res) {
    const search = param(req.query.search).slice(0, 100);
    const category = param(req.query.category).slice(0, 60);
    const match = {};
    if (category) match.category = category;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      match.$or = [{ name: pattern }, { description: pattern }, { category: pattern }];
    }

    const [total, all, tagged, options] = await Promise.all([
      SizeGuide.countDocuments(match),
      SizeGuide.countDocuments(),
      SizeGuide.distinct('category'),
      categoryOptions(),
    ]);
    const { page, pageSize, totalPages, start } = pageWindow(req.query, total);
    const guides = await SizeGuide.find(match).sort({ updatedAt: -1, _id: -1 }).skip(start).limit(pageSize).lean();

    return res.status(200).json({
      items: guides.map(toGuide),
      total, all, page, pageSize, totalPages,
      // The tags that can be chosen, and any already in use (even if that category was removed).
      categories: [...new Set([...options, ...tagged.filter(Boolean)])],
      tagOptions: options,
    });
  },

  async POST(req, res, session) {
    const { values, errors } = parseGuideInput(req.body);
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
    if (values.category && !(await categoryOptions()).includes(values.category)) throw new HttpError(400, 'Please fix the highlighted fields.', { category: 'Choose a category from the list, or none.' });
    if (await nameTaken(values.name)) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A template with this name already exists.' });

    try {
      const guide = await SizeGuide.create(values);
      await recordAudit(session, 'size_guide.created', 'SizeGuide', guide.name, null, summary(guide));
      return res.status(201).json(toGuide(guide.toObject()));
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A template with this name already exists.' });
      throw err;
    }
  },
});
