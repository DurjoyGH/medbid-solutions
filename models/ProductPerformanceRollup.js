// models/ProductPerformanceRollup.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const ProductPerformanceRollupSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    unitsSold: { type: Number, default: 0 },
    revenue: money({ default: 0 }),
  },
  MONEY_SCHEMA_OPTIONS
);

ProductPerformanceRollupSchema.index({ date: 1, product: 1 }, { unique: true });
ProductPerformanceRollupSchema.index({ product: 1, date: 1 });

export default mongoose.models.ProductPerformanceRollup || mongoose.model('ProductPerformanceRollup', ProductPerformanceRollupSchema);
