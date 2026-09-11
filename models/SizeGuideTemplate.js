// models/SizeGuideTemplate.js
import mongoose from 'mongoose';

const SizeGuideTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    tag: { type: String, default: '' }, // organizational only — doesn't restrict which products can use it
    description: { type: String, default: '' },
    headers: [{ type: String }],
    rows: [[{ type: String }]],
    tips: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.SizeGuideTemplate || mongoose.model('SizeGuideTemplate', SizeGuideTemplateSchema);
