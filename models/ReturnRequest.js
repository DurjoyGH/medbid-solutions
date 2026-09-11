// models/ReturnRequest.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const ReturnRequestSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    orderNumber: { type: String, required: true }, // denormalized snapshot for display without population
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reason: { type: String, required: true },
    details: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending Review', 'Approved', 'Rejected', 'Refunded', 'Store Credit Issued'],
      default: 'Pending Review',
    },
    // FR-012 alt flow: COD orders can't use Gateway Reversal (no gateway
    // transaction exists to reverse) — enforced at the application layer
    // (see admin Returns page), reflected here as an open string matching
    // the same provider-agnostic pattern as paymentMethod.
    refundMethod: { type: String, enum: ['Gateway Reversal', 'Bank Transfer', 'Wallet Payout', 'Store Credit', null], default: null },
    refundAmount: money({ default: null }),
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
    resolvedAt: { type: Date, default: null },
    history: [
      {
        action: { type: String, required: true },
        by: { type: String, required: true },
        note: { type: String, default: '' },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  MONEY_SCHEMA_OPTIONS
);

ReturnRequestSchema.index({ order: 1 });
ReturnRequestSchema.index({ status: 1 }); // admin review queue

export default mongoose.models.ReturnRequest || mongoose.model('ReturnRequest', ReturnRequestSchema);
