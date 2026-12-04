// lib/blog/schema.js — what a blog post may contain, for the admin form, the admin API and the
// seed script alike. Browser-safe: no database or server settings here.
import { isDay } from '../../utils/dhakaDay.js';
import { slugify } from '../utils/slugify.js';

export const BLOG_CATEGORIES = ['Guides', 'Payments & Shipping', 'Buying Tips', 'Company News'];
export const BLOG_STATUSES = ['Draft', 'Published'];
export const DEFAULT_AUTHOR = 'MedBid Solutions Team';

export const BLOG_LIMITS = {
  title: 150,
  slug: 120,
  author: 80,
  excerpt: 300,
  sections: 20,
  sectionTitle: 150,
  sectionContent: 5000,
  closingText: 400,
  seoTitle: 120,
  seoDescription: 300,
  url: 600,
};

const isText = (value) => typeof value === 'string';

/**
 * Checks what was sent. Only the fields present are read, so the same function serves creating a
 * post and changing one part of it. Anything not listed here is ignored.
 *
 * @param {object} input
 * @param {{ allowImage?: (url: string) => boolean }} [options] allowImage: which picture links are accepted.
 * @returns {{ values: object, errors: Record<string, string> }}
 */
export function parseBlogInput(input, { allowImage = () => true } = {}) {
  const values = {};
  const errors = {};
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const has = (key) => body[key] !== undefined;

  const text = (key, label, max) => {
    if (!has(key)) return;
    if (!isText(body[key])) errors[key] = `${label} must be text.`;
    else if (body[key].trim().length > max) errors[key] = `${label} cannot be longer than ${max} characters.`;
    else values[key] = body[key].trim();
  };
  const picture = (url) => isText(url) && url.length <= BLOG_LIMITS.url && (url === '' || allowImage(url));

  text('title', 'The title', BLOG_LIMITS.title);
  text('author', 'The author', BLOG_LIMITS.author);
  text('excerpt', 'The excerpt', BLOG_LIMITS.excerpt);
  text('closingText', 'The closing text', BLOG_LIMITS.closingText);
  text('seoTitle', 'The SEO title', BLOG_LIMITS.seoTitle);
  text('seoDescription', 'The SEO description', BLOG_LIMITS.seoDescription);

  if (has('title') && values.title === '') errors.title = 'Give the post a title.';
  if (has('author') && values.author === '') values.author = DEFAULT_AUTHOR;

  if (has('slug')) {
    if (!isText(body.slug)) errors.slug = 'The web address must be text.';
    else {
      const slug = slugify(body.slug);
      if (slug.length > BLOG_LIMITS.slug) errors.slug = `The web address cannot be longer than ${BLOG_LIMITS.slug} characters.`;
      else values.slug = slug;
    }
  }

  if (has('category')) {
    if (!BLOG_CATEGORIES.includes(body.category)) errors.category = 'Choose a category from the list.';
    else values.category = body.category;
  }

  if (has('status')) {
    if (!BLOG_STATUSES.includes(body.status)) errors.status = 'Unknown status.';
    else values.status = body.status;
  }

  if (has('publishedDay')) {
    if (!isDay(body.publishedDay)) errors.publishedDay = 'Choose a real date.';
    else values.publishedDay = body.publishedDay;
  }

  if (has('coverImage')) {
    if (!picture(body.coverImage)) errors.coverImage = 'Upload the picture here; links to other sites cannot be used.';
    else values.coverImage = body.coverImage;
  }

  if (has('sections')) {
    const list = body.sections;
    if (!Array.isArray(list) || list.length > BLOG_LIMITS.sections) {
      errors.sections = `Use at most ${BLOG_LIMITS.sections} sections.`;
    } else {
      const sections = [];
      for (const [index, section] of list.entries()) {
        const at = `Section ${index + 1}`;
        const title = section?.title ?? '';
        const content = section?.content ?? '';
        const image = section?.image ?? '';
        if (!section || typeof section !== 'object' || !isText(title) || !isText(content)) errors.sections = `${at} is not valid.`;
        else if (title.trim().length > BLOG_LIMITS.sectionTitle) errors.sections = `${at}: the title cannot be longer than ${BLOG_LIMITS.sectionTitle} characters.`;
        else if (content.trim().length > BLOG_LIMITS.sectionContent) errors.sections = `${at}: the text cannot be longer than ${BLOG_LIMITS.sectionContent} characters.`;
        else if (!picture(image)) errors.sections = `${at}: upload the picture here; links to other sites cannot be used.`;
        else if (title.trim() || content.trim() || image) sections.push({ title: title.trim(), content: content.trim(), image });
        if (errors.sections) break;
      }
      if (!errors.sections) values.sections = sections;
    }
  }

  return { values, errors };
}

/** What a post needs before shoppers can see it. A draft may be unfinished. */
export function publishErrors(post) {
  const errors = {};
  if (!post.excerpt) errors.excerpt = 'Add an excerpt before publishing: it is shown on the blog cards.';
  if (!post.coverImage) errors.coverImage = 'Add a cover picture before publishing.';
  if (!post.sections?.some((section) => section.content)) errors.sections = 'Write at least one section of text before publishing.';
  return errors;
}
