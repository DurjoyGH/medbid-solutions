// models/Faq.js
import mongoose from 'mongoose';

const FaqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: 'General' },
    locale: { type: String, enum: ['en', 'bn'], default: 'en' }, // FR-030
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

FaqSchema.index({ locale: 1, category: 1, displayOrder: 1 });

export default mongoose.models.Faq || mongoose.model('Faq', FaqSchema);
