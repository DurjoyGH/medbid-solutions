// models/ProductVariant.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const ProductVariantSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true, unique: true },
    size: { type: String, default: null },
    color: { type: String, default: null },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} }, // future variant dimensions beyond size/color
    priceOverride: money({ default: null }),
  },
  MONEY_SCHEMA_OPTIONS
);

ProductVariantSchema.index({ product: 1 });
ProductVariantSchema.index({ product: 1, size: 1, color: 1 }, { unique: true });

export default mongoose.models.ProductVariant || mongoose.model('ProductVariant', ProductVariantSchema);
