// models/RefundRecord.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const RefundRecordSchema = new mongoose.Schema(
  {
    transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'PaymentTransaction', required: true },
    amount: money({ required: true }),
    method: { type: String, enum: ['gateway_reversal', 'bank_transfer', 'wallet_payout', 'store_credit'], required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  },
  MONEY_SCHEMA_OPTIONS
);

RefundRecordSchema.index({ transaction: 1 });
RefundRecordSchema.index({ status: 1 });

export default mongoose.models.RefundRecord || mongoose.model('RefundRecord', RefundRecordSchema);
