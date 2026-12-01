// models/SizeGuide.js — reusable size / spec tables, a starting point for a
// product's own table in the product form.
import mongoose from 'mongoose';
import { GUIDE_LIMITS } from '../lib/sizeGuides/schema.js';

const SizeGuideSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: GUIDE_LIMITS.name },
    category: { type: String, default: '', trim: true, maxlength: GUIDE_LIMITS.category },
    description: { type: String, default: '', maxlength: GUIDE_LIMITS.description },
    headers: { type: [String], default: [] },
    rows: { type: [[String]], default: [] },
    tips: { type: String, default: '', maxlength: GUIDE_LIMITS.tips },
  },
  { timestamps: true }
);

// Two templates cannot share a name (capital letters do not count as different).
SizeGuideSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.models.SizeGuide || mongoose.model('SizeGuide', SizeGuideSchema);
