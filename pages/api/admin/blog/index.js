// The admin blog list (GET, a page at a time: ?search&status&category&page&limit) and
// creating a post (POST).
import BlogPost from '@/models/BlogPost';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { BLOG_CATEGORIES, DEFAULT_AUTHOR, parseBlogInput, publishErrors } from '@/lib/blog/schema';
import { publishedAtFor, revalidateBlog, toAdminPost } from '@/lib/blog/server';
import { isOwnImage } from '@/lib/media/ownImage';
import { slugify } from '@/lib/utils/slugify';
import { dayOf } from '@/utils/dhakaDay';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

export const config = { api: { bodyParser: { sizeLimit: '500kb' } } };

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');

const STATUS_FILTERS = {
  Published: (now) => ({ status: 'Published', publishedAt: { $lte: now } }),
  Scheduled: (now) => ({ status: 'Published', publishedAt: { $gt: now } }),
  Draft: () => ({ status: 'Draft' }),
};

export default adminRoute('Blog', {
  async GET(req, res) {
    const now = new Date();
    const search = param(req.query.search).slice(0, 100);
    const status = param(req.query.status);
    const category = param(req.query.category);
    if (status && !Object.hasOwn(STATUS_FILTERS, status)) throw new HttpError(400, 'Unknown status.');
    if (category && !BLOG_CATEGORIES.includes(category)) throw new HttpError(400, 'Unknown category.');

    const base = {
      ...(category ? { category } : {}),
      ...(search ? { title: new RegExp(escapeRegex(search), 'i') } : {}),
    };
    const match = status ? { ...base, ...STATUS_FILTERS[status](now) } : base;

    const [total, all, ...byStatus] = await Promise.all([
      BlogPost.countDocuments(match),
      BlogPost.countDocuments(base),
      ...Object.values(STATUS_FILTERS).map((filter) => BlogPost.countDocuments({ ...base, ...filter(now) })),
    ]);
    const counts = { all, ...Object.fromEntries(Object.keys(STATUS_FILTERS).map((key, i) => [key, byStatus[i]])) };

    const { page, pageSize, totalPages, start } = pageWindow(req.query, total);
    const posts = await BlogPost.find(match).sort({ publishedAt: -1, _id: -1 }).skip(start).limit(pageSize).select('-sections').lean();
    return res.status(200).json({ items: posts.map((p) => toAdminPost(p, now)), total, page, pageSize, totalPages, counts });
  },

  async POST(req, res, session) {
    const { values, errors } = parseBlogInput(req.body, { allowImage: isOwnImage });
    if (values.title === undefined && !errors.title) errors.title = 'Give the post a title.';
    const slug = values.slug || slugify(values.title || '').slice(0, 120);
    if (!slug && !errors.title) errors.title = 'The title needs at least one letter or number (a-z, 0-9).';

    const post = {
      category: BLOG_CATEGORIES[0],
      author: DEFAULT_AUTHOR,
      status: 'Draft',
      sections: [],
      ...values,
      slug,
    };
    if (post.status === 'Published') Object.assign(errors, { ...publishErrors(post), ...errors });
    if (Object.keys(errors).length) throw new HttpError(400, Object.values(errors)[0], errors);

    const taken = { slug: 'Another post already uses this web address.' };
    if (await BlogPost.exists({ slug })) throw new HttpError(409, taken.slug, taken);

    const { publishedDay, ...fields } = post;
    let created;
    try {
      created = await BlogPost.create({ ...fields, publishedAt: publishedAtFor(publishedDay || dayOf(new Date())) });
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, taken.slug, taken);
      throw err;
    }

    await recordAudit(session, 'blog.created', 'BlogPost', created.slug, null, { title: created.title, status: created.status });
    await revalidateBlog(res, [created.slug]);
    return res.status(201).json(toAdminPost(created.toObject()));
  },
});
