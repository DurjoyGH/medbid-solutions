// models/Address.js
import mongoose from 'mongoose';

const AddressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, trim: true }, // e.g. "Home", "Office"
    recipientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    district: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    country: { type: String, default: 'BD' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AddressSchema.index({ user: 1 });
// Key DB Design decision, replicated exactly: guarantees at most one
// default address per customer AT THE DATABASE LEVEL, not just in
// application logic. Only possible because Address is its own collection.
AddressSchema.index(
  { user: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } }
);

export default mongoose.models.Address || mongoose.model('Address', AddressSchema);
