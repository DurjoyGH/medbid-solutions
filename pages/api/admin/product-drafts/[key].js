// Saves (PUT) or discards (DELETE) one of the signed-in admin's drafts.
import ProductDraft from '@/models/ProductDraft';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';
import { isOwnImage } from '@/lib/media/ownImage';
import { MAX_DRAFTS, MAX_DRAFT_BYTES } from '@/lib/products/drafts';
import { emptyForm } from '@/lib/products/form';

const KEY_PATTERN = /^[a-z0-9-]{8,64}$/i;
const urlsOf = (data) => (Array.isArray(data?.images) ? data.images.filter((url) => typeof url === 'string') : []);

export default adminRoute('Products', {
  async PUT(req, res, session) {
    const { key } = req.query;
    if (typeof key !== 'string' || !KEY_PATTERN.test(key)) throw new HttpError(400, 'Invalid draft.');
    const owned = { admin: session.user.id, key }; // never another admin's draft

    const { data, step } = req.body && typeof req.body === 'object' ? req.body : {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Nothing to save.');

    // Store only fields the form knows about, and only photos from our own library.
    const clean = Object.fromEntries(Object.keys(emptyForm).filter((field) => field in data).map((field) => [field, data[field]]));
    if (Array.isArray(clean.images)) clean.images = clean.images.filter((url) => isOwnImage(url)).slice(0, 10);
    else delete clean.images;
    if (Buffer.byteLength(JSON.stringify(clean)) > MAX_DRAFT_BYTES) throw new HttpError(413, 'This draft is too large to save.');

    const previous = await ProductDraft.findOne(owned).select('data.images').lean();
    if (!previous && (await ProductDraft.countDocuments({ admin: session.user.id })) >= MAX_DRAFTS) {
      throw new HttpError(409, `You already have ${MAX_DRAFTS} unfinished products. Discard one first.`);
    }

    await ProductDraft.updateOne(owned, { $set: { data: clean, step: Number.isInteger(step) && step >= 1 && step <= 8 ? step : 1 } }, { upsert: true });

    // Photos taken out of the draft are not kept in the image library.
    const kept = new Set(urlsOf(clean));
    await deleteUnusedImages(urlsOf(previous?.data).filter((url) => !kept.has(url))).catch((err) => console.error('Draft photo cleanup failed:', err));
    return res.status(200).json({ success: true });
  },

  async DELETE(req, res, session) {
    const { key } = req.query;
    if (typeof key !== 'string' || !KEY_PATTERN.test(key)) throw new HttpError(400, 'Invalid draft.');
    const draft = await ProductDraft.findOneAndDelete({ admin: session.user.id, key }).lean();

    // Photos that only this draft used go away with it (a saved product keeps its own).
    if (draft) await deleteUnusedImages(urlsOf(draft.data)).catch((err) => console.error('Draft photo cleanup failed:', err));
    return res.status(200).json({ success: true });
  },
});
