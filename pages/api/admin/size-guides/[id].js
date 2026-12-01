// Edits (PUT) or deletes (DELETE) one template.
import SizeGuide from '@/models/SizeGuide';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { parseGuideInput } from '@/lib/sizeGuides/schema';
import { categoryOptions, findGuide, nameTaken, summary, toGuide } from '@/lib/sizeGuides/server';

export default adminRoute('Size Guide Templates', {
  async PUT(req, res, session) {
    const before = await findGuide(req.query.id);
    const { values, errors } = parseGuideInput(req.body);
    if (!values) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
    // A tag that is already on this template stays valid even if the category was since removed.
    if (values.category && values.category !== before.category && !(await categoryOptions()).includes(values.category)) {
      throw new HttpError(400, 'Please fix the highlighted fields.', { category: 'Choose a category from the list, or none.' });
    }
    if (await nameTaken(values.name, before._id)) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A template with this name already exists.' });

    try {
      const after = await SizeGuide.findByIdAndUpdate(before._id, { $set: values }, { new: true, runValidators: true }).lean();
      if (!after) throw new HttpError(404, 'Template not found.');
      await recordAudit(session, 'size_guide.updated', 'SizeGuide', after.name, summary(before), summary(after));
      return res.status(200).json(toGuide(after));
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, 'Please fix the highlighted fields.', { name: 'A template with this name already exists.' });
      throw err;
    }
  },

  async DELETE(req, res, session) {
    // Products keep their own copy of a table, so deleting a template changes none of them.
    const guide = await findGuide(req.query.id);
    await SizeGuide.deleteOne({ _id: guide._id });
    await recordAudit(session, 'size_guide.deleted', 'SizeGuide', guide.name, summary(guide), null);
    return res.status(200).json({ message: 'Template deleted.' });
  },
});
