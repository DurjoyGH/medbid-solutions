// models/RateLimit.js — request counters for lib/security/rateLimit.js.
import mongoose from 'mongoose';

const RateLimitSchema = new mongoose.Schema(
  {
    _id: { type: String },
    count: { type: Number, default: 0 },
    // MongoDB removes the counter by itself once its time window is over.
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { versionKey: false }
);

export default mongoose.models.RateLimit || mongoose.model('RateLimit', RateLimitSchema);
