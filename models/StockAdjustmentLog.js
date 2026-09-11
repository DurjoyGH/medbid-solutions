// models/StockAdjustmentLog.js
import mongoose from 'mongoose';

const StockAdjustmentLogSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true },
    delta: { type: Number, required: true }, // positive = restock, negative = deduction
    reason: { type: String, required: true }, // e.g. "manual_adjustment", "order_cancelled", "return_restocked"
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null }, // null = system action
    previousQty: { type: Number, required: true },
    newQty: { type: Number, required: true },
  },
  { timestamps: true }
);

StockAdjustmentLogSchema.index({ sku: 1, createdAt: -1 });

export default mongoose.models.StockAdjustmentLog || mongoose.model('StockAdjustmentLog', StockAdjustmentLogSchema);
