// models/ContactInquiry.js
import mongoose from 'mongoose';

const ContactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    subject: { type: String, default: '' },
    message: { type: String, required: true },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
    replies: [
      {
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', required: true },
        message: { type: String, required: true },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

ContactInquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.ContactInquiry || mongoose.model('ContactInquiry', ContactInquirySchema);
