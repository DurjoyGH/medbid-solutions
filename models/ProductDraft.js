// models/ProductDraft.js — an unfinished "Add Product" form, saved as the admin
// types. Kept apart from Product so partial data never weakens its rules.
import mongoose from 'mongoose';

const ProductDraftSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', required: true },
    key: { type: String, required: true }, // chosen by the browser, so repeated saves update one draft
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    step: { type: Number, default: 1 },
  },
  { timestamps: true }
);

ProductDraftSchema.index({ admin: 1, key: 1 }, { unique: true });

export default mongoose.models.ProductDraft || mongoose.model('ProductDraft', ProductDraftSchema);
