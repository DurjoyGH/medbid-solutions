// models/ContentPage.js — the text of one public information page. Its shape is
// defined and checked by lib/content/schema.js.
import mongoose from 'mongoose';

const ContentPageSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
    // When the words last changed: shown as "Last Updated" on policy pages.
    contentUpdatedAt: { type: Date, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.ContentPage || mongoose.model('ContentPage', ContentPageSchema);
