// models/SendLock.js — stops the same announcement being sent twice at once.
import mongoose from 'mongoose';

const SendLockSchema = new mongoose.Schema(
  {
    _id: { type: String },
    // A lock left behind by a restarted server frees itself.
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { versionKey: false }
);

export default mongoose.models.SendLock || mongoose.model('SendLock', SendLockSchema);
