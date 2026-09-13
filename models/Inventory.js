// models/Inventory.js
import mongoose from 'mongoose';

const InventorySchema = new mongoose.Schema(
  {
    variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', required: true, unique: true },
    sku: { type: String, required: true, unique: true }, // denormalized for fast lookup without a join
    availableQuantity: { type: Number, default: 0, min: 0 },
    reservedQuantity: { type: Number, default: 0, min: 0 },
    reorderThreshold: { type: Number, default: 15 }, // matches the 15-unit low-stock threshold used throughout the admin UI
  },
  { timestamps: true }
);

InventorySchema.index({ availableQuantity: 1, reorderThreshold: 1 }); // low-stock alert queries

// Atomic reservation — the Mongo-idiomatic equivalent of the DB Design
// doc's "row-level SELECT FOR UPDATE lock inside a transaction." A single
// findOneAndUpdate with a query-level quantity check is atomic in MongoDB:
// two concurrent requests for the last unit cannot both succeed.
InventorySchema.statics.reserve = async function (sku, quantity, options = {}) {
  return this.findOneAndUpdate(
    { sku, availableQuantity: { $gte: quantity } },
    { $inc: { availableQuantity: -quantity, reservedQuantity: quantity } },
    { new: true, session: options.session }
  );
};

InventorySchema.statics.release = async function (sku, quantity, options = {}) {
  return this.findOneAndUpdate(
    { sku },
    { $inc: { availableQuantity: quantity, reservedQuantity: -quantity } },
    { new: true, session: options.session }
  );
};

export default mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema);
