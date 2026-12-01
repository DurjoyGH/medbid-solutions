// Lists the signed-in admin's unfinished products.
import ProductDraft from '@/models/ProductDraft';
import { adminRoute } from '@/lib/api/adminRoute';
import { MAX_DRAFTS } from '@/lib/products/drafts';

export default adminRoute('Products', {
  async GET(req, res, session) {
    const drafts = await ProductDraft.find({ admin: session.user.id }).sort({ updatedAt: -1 }).limit(MAX_DRAFTS).lean();
    return res.status(200).json(drafts.map(({ key, data, step, updatedAt }) => ({ key, data, step, updatedAt })));
  },
});
