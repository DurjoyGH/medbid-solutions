// Every template, for the "start from a template" list in the product form. Open to
// whoever edits products as well as whoever manages templates.
import SizeGuide from '@/models/SizeGuide';
import { adminRoute } from '@/lib/api/adminRoute';
import { toGuide } from '@/lib/sizeGuides/server';

export default adminRoute(['Size Guide Templates', 'Products'], {
  async GET(req, res) {
    const guides = await SizeGuide.find().sort({ name: 1 }).limit(200).lean();
    return res.status(200).json({ items: guides.map(toGuide) });
  },
});
