// Every brand, for the lists in the product form and the bulk import. Open to
// whoever manages brands or products.
import Brand from '@/models/Brand';
import { adminRoute } from '@/lib/api/adminRoute';
import { toBrand } from '@/lib/catalog/server';

export default adminRoute(['Brands', 'Products', 'Bulk Import'], {
  async GET(req, res) {
    const brands = await Brand.find().collation({ locale: 'en', strength: 2 }).sort({ name: 1 }).lean();
    return res.status(200).json(brands.map((b) => toBrand(b)));
  },
});
