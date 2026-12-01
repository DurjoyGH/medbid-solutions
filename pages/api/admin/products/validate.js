// Checks a product before it is saved, so the wizard can stop on the right step.
// POST { ...product, id? } -> { errors: { field: message } }
import mongoose from 'mongoose';
import Product from '@/models/Product';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { cleanProductBody } from '@/lib/products/clean';
import { findProductConflicts } from '@/lib/products/conflicts';
import { validateProduct } from '@/lib/products/validation';

export default adminRoute('Products', {
  async POST(req, res) {
    const { id, ...rest } = req.body && typeof req.body === 'object' ? req.body : {};
    let product = null;
    if (id) {
      product = mongoose.isValidObjectId(id) ? await Product.findById(id).select('sku category brand images').lean() : null;
      if (!product) throw new HttpError(404, 'Product not found.');
    }

    const values = cleanProductBody(rest, { known: new Set((product?.images || []).map((image) => image.url)) });
    const errors = { ...validateProduct(values), ...(await findProductConflicts(values, product)) };
    return res.status(200).json({ errors });
  },
});
