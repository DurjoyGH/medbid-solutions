// models/ContactInquiry.js
import mongoose from 'mongoose';
import { CONTACT_LIMITS, INQUIRY_STATUSES } from '../lib/contact/schema.js';

const ContactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: CONTACT_LIMITS.name },
    email: { type: String, required: true, maxlength: CONTACT_LIMITS.email },
    phone: { type: String, default: '', maxlength: CONTACT_LIMITS.phone },
    subject: { type: String, default: '', maxlength: CONTACT_LIMITS.subject },
    message: { type: String, required: true, maxlength: CONTACT_LIMITS.message },
    status: { type: String, enum: INQUIRY_STATUSES, default: 'Open' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
    replies: [
      {
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', required: true },
        message: { type: String, required: true, maxlength: CONTACT_LIMITS.reply },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

ContactInquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.ContactInquiry || mongoose.model('ContactInquiry', ContactInquirySchema);
