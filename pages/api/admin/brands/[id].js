// Edits (PUT) or deletes (DELETE) one brand. The web address never changes.
import Brand from '@/models/Brand';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseBrandInput } from '@/lib/catalog/schema';
import { brandCounts, findBrand, nameTaken, productsUsing, toBrand } from '@/lib/catalog/server';
import { deleteUnusedImages } from '@/lib/media/deleteUnusedImages';
import { isOwnImage } from '@/lib/media/ownImage';

const summary = (brand) => ({ name: brand.name, isActive: brand.isActive !== false, logo: Boolean(brand.logo) });
const dropImage = (url) => (url ? deleteUnusedImages([url]).catch((err) => console.error('Old logo was not removed:', err)) : null);

export default adminRoute('Brands', {
  async PUT(req, res, session) {
    const before = await findBrand(req.query.id);
    // A logo already on the brand stays valid even if it is not from our library.
    const { values, errors } = parseBrandInput(req.body, { allowedLogo: (url) => url === before.logo || isOwnImage(url) });
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
    if (values.name !== before.name && (await nameTaken(Brand, values.name, {}, before._id))) {
      throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A brand with this name already exists.' });
    }

    try {
      const after = await Brand.findByIdAndUpdate(before._id, { $set: values }, { new: true, runValidators: true }).lean();
      if (!after) throw new HttpError(404, 'Brand not found.');
      await recordAudit(session, 'brand.updated', 'Brand', after.slug, summary(before), summary(after));
      // The replaced or removed logo goes, once nothing shows it.
      if (before.logo && before.logo !== after.logo) await dropImage(before.logo);
      return res.status(200).json(toBrand(after, (await brandCounts([after._id])).get(String(after._id)) || 0));
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A brand with this name already exists.' });
      throw err;
    }
  },

  async DELETE(req, res, session) {
    const brand = await findBrand(req.query.id);
    // Archived products still point to the brand, so they count too.
    const used = await productsUsing('brand', brand._id);
    if (used > 0) throw new HttpError(409, `${used} product${used === 1 ? ' still uses' : 's still use'} this brand (archived ones included). Move them to another brand first, or set the brand to Inactive.`);

    await Brand.deleteOne({ _id: brand._id });
    await recordAudit(session, 'brand.deleted', 'Brand', brand.slug, summary(brand), null);
    await dropImage(brand.logo);
    return res.status(200).json({ message: 'Brand deleted.' });
  },
});
