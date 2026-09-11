// models/StockReservation.js
import mongoose from 'mongoose';

const StockReservationSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['active', 'released', 'committed'], default: 'active' },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

StockReservationSchema.index({ order: 1 });
StockReservationSchema.index({ sku: 1, status: 1 });
StockReservationSchema.index({ expiresAt: 1 }, { partialFilterExpression: { status: 'active' } }); // for the expiry sweep job

export default mongoose.models.StockReservation || mongoose.model('StockReservation', StockReservationSchema);
