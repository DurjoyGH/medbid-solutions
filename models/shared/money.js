// models/shared/money.js
import mongoose from 'mongoose';

// Money is always Decimal128, never a plain Number — avoids floating-point
// rounding errors in financial math (price × quantity, discounts, refunds).
// The getter/setter pair means application code still reads/writes plain
// JS numbers; only raw aggregation pipelines need an explicit $toDouble.
// Schemas using this MUST set `{ toJSON: { getters: true }, toObject: { getters: true } }`
// so API responses serialize as numbers, not Decimal128 objects.
export const money = (opts = {}) => ({
  type: mongoose.Schema.Types.Decimal128,
  get: (v) => (v === null || v === undefined ? v : parseFloat(v.toString())),
  set: (v) => (v === null || v === undefined ? v : mongoose.Types.Decimal128.fromString(String(v))),
  ...opts,
});

export const MONEY_SCHEMA_OPTIONS = {
  timestamps: true,
  toJSON: { getters: true },
  toObject: { getters: true },
};
