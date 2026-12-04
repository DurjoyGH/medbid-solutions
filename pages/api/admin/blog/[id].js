// One blog post: GET (for the editor), PUT (change all or part of it), DELETE.
// The web address (slug) is set when the post is made and does not change, so shared links keep working.
import mongoose from 'mongoose';
import BlogPost from '@/models/BlogPost';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseBlogInput, publishErrors } from '@/lib/blog/schema';
import { publishedAtFor, revalidateBlog, toAdminPost } from '@/lib/blog/server';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';
import { isOwnImage } from '@/lib/media/ownImage';

export const config = { api: { bodyParser: { sizeLimit: '500kb' } } };

const load = async (id) => {
  const post = typeof id === 'string' && mongoose.isValidObjectId(id) ? await BlogPost.findById(id) : null;
  if (!post) throw new HttpError(404, 'Post not found.');
  return post;
};

const picturesOf = (post) => [post.coverImage, ...(post.sections || []).map((s) => s.image)].filter(Boolean);
const summary = (post) => ({ title: post.title, status: post.status, category: post.category });

/** Removes pictures that no post (or anything else) shows any more. A failure only leaves a spare file. */
const tidy = (urls) => deleteUnusedImages(urls).catch((err) => console.error('Blog picture cleanup failed:', err));

export default adminRoute('Blog', {
  async GET(req, res) {
    const post = await load(req.query.id);
    return res.status(200).json(toAdminPost(post.toObject()));
  },

  async PUT(req, res, session) {
    const post = await load(req.query.id);
    const before = summary(post);
    const oldPictures = picturesOf(post);
    // Pictures the post already has may stay, even ones that were not uploaded here (imported posts).
    const known = new Set(oldPictures);

    const { values, errors } = parseBlogInput(req.body, { allowImage: (url) => known.has(url) || isOwnImage(url) });
    const { publishedDay, slug, ...changes } = values;
    post.set(changes);
    if (publishedDay) post.publishedAt = publishedAtFor(publishedDay, post.publishedAt);
    if (post.status === 'Published') Object.assign(errors, { ...publishErrors(post), ...errors });
    if (Object.keys(errors).length) throw new HttpError(400, Object.values(errors)[0], errors);

    await post.save();
    const kept = new Set(picturesOf(post));
    await tidy(oldPictures.filter((url) => !kept.has(url)));
    await recordAudit(session, 'blog.updated', 'BlogPost', post.slug, before, summary(post));
    await revalidateBlog(res, [post.slug]);
    return res.status(200).json(toAdminPost(post.toObject()));
  },

  async DELETE(req, res, session) {
    const post = await load(req.query.id);
    await post.deleteOne();
    await tidy(picturesOf(post));
    await recordAudit(session, 'blog.deleted', 'BlogPost', post.slug, summary(post), null);
    await revalidateBlog(res, [post.slug]);
    return res.status(200).json({ success: true });
  },
});
