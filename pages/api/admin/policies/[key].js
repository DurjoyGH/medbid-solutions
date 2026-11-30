// Reads (GET) and saves (PUT) one information page.
import AdminUser from '@/models/AdminUser';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { findContentPage } from '@/lib/content/schema';
import { tokenValues } from '@/lib/content/tokens';
import { readPage } from '@/lib/content/server';
import { savePageContent } from '@/lib/content/save';
import { getSettings } from '@/lib/settings/server';

export const config = { api: { bodyParser: { sizeLimit: '512kb' } } };

function pageFor(req) {
  const page = findContentPage(req.query.key);
  if (!page) throw new HttpError(404, 'Page not found.');
  return page;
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
    await savePageContent({ page, content, version, current: await readPage(page.key), session });
    return res.status(200).json(await describe(page));
  },
});
