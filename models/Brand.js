// models/Brand.js
import mongoose from 'mongoose';
import { CATALOG_LIMITS } from '../lib/catalog/schema.js';

const BrandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: CATALOG_LIMITS.name },
    // Fixed once created: shop addresses (/shop?brand=slug) depend on it.
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String, default: '', maxlength: CATALOG_LIMITS.logo },
    description: { type: String, default: '', maxlength: CATALOG_LIMITS.description },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Brand || mongoose.model('Brand', BrandSchema);
