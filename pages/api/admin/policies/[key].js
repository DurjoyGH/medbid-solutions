// Reads (GET) and saves (PUT) one information page.
import ContentPage from '@/models/ContentPage';
import AdminUser from '@/models/AdminUser';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { findContentPage } from '@/lib/content/schema';
import { validateContent } from '@/lib/content/validate';
import { tokenValues } from '@/lib/content/tokens';
import { readPage } from '@/lib/content/server';
import { getSettings } from '@/lib/settings/server';
import { recordAudit } from '@/lib/audit';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';

export const config = { api: { bodyParser: { sizeLimit: '512kb' } } };

function pageFor(req) {
  const page = findContentPage(req.query.key);
  if (!page) throw new HttpError(404, 'Page not found.');
  return page;
}

// Pictures must come from our own image library (or the starting placeholder),
// as the site will not resize any other account's files.
function foreignImages(value, path = '', found = []) {
  if (typeof value === 'string') {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME;
    if (cloud && value.startsWith('https://res.cloudinary.com/') && !value.startsWith(`https://res.cloudinary.com/${cloud}/`)) found.push(path);
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, child]) => foreignImages(child, path ? `${path}.${key}` : key, found));
  }
  return found;
}

async function describe(page) {
  const { saved, content } = await readPage(page.key);
  const editor = saved?.updatedBy ? await AdminUser.findById(saved.updatedBy).select('name').lean() : null;
  const { ordersShipping } = await getSettings();
  return {
    key: page.key,
    content,
    // Sent back on save, so two people cannot silently overwrite each other.
    version: saved ? saved.updatedAt.toISOString() : null,
    updatedAt: saved?.updatedAt || null,
    updatedBy: editor?.name || null,
    tokens: tokenValues(ordersShipping),
  };
}

export default adminRoute('Policies & FAQs', {
  async GET(req, res) {
    return res.status(200).json(await describe(pageFor(req)));
  },

  async PUT(req, res, session) {
    const page = pageFor(req);
    const { content, version } = req.body || {};
    const { value, errors } = validateContent(page, content);
    for (const path of foreignImages(value)) errors[path] = 'Upload the picture to your own image library.';
    if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

    const current = await readPage(page.key);
    const stale = () => new HttpError(409, 'Someone else saved this page after you opened it. Reload it, then make your change again.');
    if ((current.saved ? current.saved.updatedAt.toISOString() : null) !== (version ?? null)) throw stale();

    const before = validateContent(page, current.content).value;
    const changed = Object.keys(page.fields).filter((field) => JSON.stringify(before[field]) !== JSON.stringify(value[field]));
    if (changed.length === 0) return res.status(200).json(await describe(page));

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

    // A replaced picture is removed once nothing shows it. Failing to do so must
    // not undo the save.
    const oldImage = before.story?.image;
    if (oldImage && oldImage !== value.story.image) await deleteUnusedImages([oldImage]).catch((err) => console.error('Old picture was not removed:', err));

    return res.status(200).json(await describe(page));
  },
});
