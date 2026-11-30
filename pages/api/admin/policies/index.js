// Lists the editable information pages and when each was last saved.
import ContentPage from '@/models/ContentPage';
import '@/models/AdminUser';
import dbConnect from '@/lib/mongodb';
import { adminRoute } from '@/lib/api/adminRoute';
import { CONTENT_PAGES } from '@/lib/content/schema';

export default adminRoute('Policies & FAQs', {
  async GET(req, res) {
    await dbConnect();
    const saved = await ContentPage.find().select('key updatedAt updatedBy').populate('updatedBy', 'name').lean();
    const byKey = Object.fromEntries(saved.map((doc) => [doc.key, doc]));

    return res.status(200).json({
      pages: CONTENT_PAGES.map(({ key, label, route }) => ({
        key,
        label,
        route,
        updatedAt: byKey[key]?.updatedAt || null,
        updatedBy: byKey[key]?.updatedBy?.name || null,
      })),
    });
  },
});
