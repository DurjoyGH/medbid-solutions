// lib/blog/server.js — reading blog posts for the pages and APIs. Server-only.
import dbConnect from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';
import { dayOf, startOfDay } from '@/utils/dhakaDay';

/** What shoppers may see: published, and its date has arrived. */
export const visible = (now = new Date()) => ({ status: 'Published', publishedAt: { $lte: now } });

const CARD_FIELDS = 'title slug category author coverImage excerpt publishedAt';

/** Only what a card shows. The date is sent as a Bangladesh calendar day, so it reads the same everywhere. */
export const toCard = (post) => ({
  id: String(post._id),
  slug: post.slug,
  title: post.title,
  category: post.category,
  author: post.author || '',
  coverImage: post.coverImage || '',
  excerpt: post.excerpt || '',
  publishedDay: dayOf(post.publishedAt),
});

export async function listPublished({ limit = 200 } = {}) {
  await dbConnect();
  const posts = await BlogPost.find(visible()).sort({ publishedAt: -1, _id: -1 }).limit(limit).select(CARD_FIELDS).lean();
  return posts.map(toCard);
}

/** One post for its own page, or null. */
export async function getPublished(slug) {
  if (typeof slug !== 'string' || !slug) return null;
  await dbConnect();
  const post = await BlogPost.findOne({ ...visible(), slug: slug.toLowerCase() }).lean();
  if (!post) return null;
  return {
    ...toCard(post),
    sections: (post.sections || []).map(({ title, image, content }) => ({ title: title || '', image: image || '', content: content || '' })),
    closingText: post.closingText || '',
    seoTitle: post.seoTitle || '',
    seoDescription: post.seoDescription || '',
    publishedAt: post.publishedAt.toISOString(),
    updatedAt: (post.updatedAt || post.publishedAt).toISOString(),
  };
}

/** Up to `limit` other posts: the same category first, then the newest of the rest. */
export async function listRelated(post, limit = 3) {
  await dbConnect();
  const others = { ...visible(), slug: { $ne: post.slug } };
  const sameCategory = await BlogPost.find({ ...others, category: post.category }).sort({ publishedAt: -1, _id: -1 }).limit(limit).select(CARD_FIELDS).lean();
  const rest =
    sameCategory.length < limit
      ? await BlogPost.find({ ...others, category: { $ne: post.category } }).sort({ publishedAt: -1, _id: -1 }).limit(limit - sameCategory.length).select(CARD_FIELDS).lean()
      : [];
  return [...sameCategory, ...rest].map(toCard);
}

/** The shape the admin screens use. */
export function toAdminPost(post, now = new Date()) {
  return {
    id: String(post._id),
    title: post.title,
    slug: post.slug,
    category: post.category,
    author: post.author || '',
    coverImage: post.coverImage || '',
    excerpt: post.excerpt || '',
    sections: (post.sections || []).map(({ title, image, content }) => ({ title: title || '', image: image || '', content: content || '' })),
    closingText: post.closingText || '',
    seoTitle: post.seoTitle || '',
    seoDescription: post.seoDescription || '',
    status: post.status,
    // "Scheduled": switched on, but its date has not arrived yet.
    effectiveStatus: post.status === 'Published' && post.publishedAt > now ? 'Scheduled' : post.status,
    publishedDay: post.publishedAt ? dayOf(post.publishedAt) : dayOf(now),
    updatedAt: post.updatedAt || null,
  };
}

/**
 * The moment a post counts from, for a chosen Bangladesh day: now when that day is today (so the
 * newest post is first), otherwise the start of the day. Unchanged day keeps the old time.
 */
export function publishedAtFor(day, current, now = new Date()) {
  if (current && dayOf(current) === day) return current;
  return day === dayOf(now) ? now : startOfDay(new Date(`${day}T12:00:00+06:00`));
}

/**
 * Rebuilds the pages that show posts, so a change appears at once instead of within a minute.
 * Never fails the request: the pages refresh themselves anyway.
 */
export async function revalidateBlog(res, slugs = []) {
  const paths = ['/', '/blog', ...new Set(slugs.filter(Boolean).map((slug) => `/blog/${slug}`))];
  await Promise.all(paths.map((path) => res.revalidate(path).catch((err) => console.error(`Could not refresh ${path}:`, err.message))));
}
