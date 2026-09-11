// models/DailySalesRollup.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const DailySalesRollupSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    currency: { type: String, default: 'BDT' },
    totalOrders: { type: Number, default: 0 },
    totalRevenue: money({ default: 0 }),
    totalRefunds: money({ default: 0 }),
    isProvisional: { type: Boolean, default: true }, // never presented as final until the day's events are fully processed
  },
  MONEY_SCHEMA_OPTIONS
);

DailySalesRollupSchema.index({ date: 1, currency: 1 }, { unique: true });

export default mongoose.models.DailySalesRollup || mongoose.model('DailySalesRollup', DailySalesRollupSchema);
