// models/Category.js
import mongoose from 'mongoose';
import { CATALOG_LIMITS } from '../lib/catalog/schema.js';

const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: CATALOG_LIMITS.name },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', maxlength: CATALOG_LIMITS.description },
    // Self-reference for the 2-level Category -> Subcategory hierarchy
    // (matches the real taxonomy already live in the Navbar/Shop/Products
    // admin page). Deliberately no nested-set lft/rght columns — at this
    // catalog scale (dozens of nodes, 2 levels deep), a simple parent ref +
    // an app-level tree build is simpler and equally fast; nested-set
    // indexing is Postgres-relational-scale optimization, not needed here.
    parentCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CategorySchema.index({ parentCategory: 1, displayOrder: 1 });

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);