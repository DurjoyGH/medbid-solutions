// models/Policy.js
import mongoose from 'mongoose';

const PolicySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // e.g. "privacy-policy", "terms-of-service", "shipping", "returns"
    title: { type: String, required: true },
    route: { type: String, required: true }, // the real public page, e.g. "/privacy-policy"
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Policy || mongoose.model('Policy', PolicySchema);
