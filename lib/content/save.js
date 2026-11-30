// lib/content/save.js — the one way page content is saved: checked against its
// schema, refused if someone else saved first, and recorded in the audit log.
import ContentPage from '@/models/ContentPage';
import { HttpError } from '@/lib/api/adminRoute';
import { validateContent } from '@/lib/content/validate';
import { recordAudit } from '@/lib/audit';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';

// Every picture a piece of content shows, as [path, url].
function pictures(field, value, path = '') {
  if (field.type === 'image') return value ? [[path, value]] : [];
  if (field.type === 'group') return Object.entries(field.fields).flatMap(([name, child]) => pictures(child, value?.[name], path ? `${path}.${name}` : name));
  if (field.type === 'list') return (value || []).flatMap((item, i) => pictures(field.item, item, `${path}.${i}`));
  return [];
}

// Pictures must come from our own image library (or a starting placeholder), as
// the site will not resize any other account's files.
const isForeign = (url) => {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  return Boolean(cloud) && url.startsWith('https://res.cloudinary.com/') && !url.startsWith(`https://res.cloudinary.com/${cloud}/`);
};

/**
 * @param current  { saved, content } as read just now
 * @param version  what the editor was given when it loaded the page
 * @returns whether anything changed
 */
export async function savePageContent({ page, content, version, current, session }) {
  const schema = { type: 'group', fields: page.fields };
  const { value, errors } = validateContent(page, content);
  for (const [path, url] of pictures(schema, value)) {
    if (isForeign(url)) errors[path] = 'Upload the picture to your own image library.';
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

  const stale = () => new HttpError(409, 'Someone else saved this page after you opened it. Reload it, then make your change again.');
  if ((current.saved ? current.saved.updatedAt.toISOString() : null) !== (version ?? null)) throw stale();

  const before = validateContent(page, current.content).value;
  const changed = Object.keys(page.fields).filter((field) => JSON.stringify(before[field]) !== JSON.stringify(value[field]));
  if (changed.length === 0) return false;

  const update = { content: value, contentUpdatedAt: new Date(), updatedBy: session.user.id };
  if (current.saved) {
    // Matching on the version again closes the gap between reading and writing.
    const result = await ContentPage.updateOne({ key: page.key, updatedAt: current.saved.updatedAt }, { $set: update });
    if (result.matchedCount === 0) throw stale();
  } else {
    try {
      await ContentPage.create({ key: page.key, ...update });
    } catch (err) {
      if (err.code === 11000) throw stale();
      throw err;
    }
  }

  const pick = (source) => Object.fromEntries(changed.map((field) => [field, source[field]]));
  await recordAudit(session, 'content.updated', 'ContentPage', page.key, pick(before), pick(value));

  // Replaced pictures are removed once nothing shows them. Failing to do so must
  // not undo the save.
  const kept = new Set(pictures(schema, value).map(([, url]) => url));
  const dropped = pictures(schema, before).map(([, url]) => url).filter((url) => !kept.has(url));
  if (dropped.length) await deleteUnusedImages(dropped).catch((err) => console.error('Old pictures were not removed:', err));
  return true;
}
