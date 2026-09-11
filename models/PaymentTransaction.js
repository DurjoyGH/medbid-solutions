// models/PaymentTransaction.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const PaymentTransactionSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    provider: { type: String, required: true }, // open string — new gateways addable via config alone, no schema migration
    providerTransactionRef: { type: String, default: null },
    amount: money({ required: true }),
    currency: { type: String, default: 'BDT' },
    status: { type: String, enum: ['initiated', 'success', 'failed', 'due_on_delivery', 'refunded'], default: 'initiated' },
    rawCallbackPayload: { type: mongoose.Schema.Types.Mixed, default: null },
    // Embedded rather than a separate PaymentRetryAttempt collection — a
    // small, always-read-with-parent log doesn't need its own table.
    retryAttempts: [
      {
        attemptNumber: { type: Number, required: true },
        status: { type: String, required: true },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  MONEY_SCHEMA_OPTIONS
);

PaymentTransactionSchema.index({ order: 1 });
// Fast webhook reconciliation, and the mechanism that makes duplicate
// webhook delivery safe to ignore (NFR-008: idempotent checkout).
PaymentTransactionSchema.index({ provider: 1, providerTransactionRef: 1 }, { unique: true, sparse: true });

export default mongoose.models.PaymentTransaction || mongoose.model('PaymentTransaction', PaymentTransactionSchema);
