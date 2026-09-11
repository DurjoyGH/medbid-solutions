// models/Cart.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const CartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    currency: { type: String, default: 'BDT' },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
        sku: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPriceSnapshot: money({ required: true }), // price at add-to-cart time, never retroactively changes
        colorSnapshot: { type: String, default: '' },
        sizeSnapshot: { type: String, default: '' },
        addedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  MONEY_SCHEMA_OPTIONS
);

export default mongoose.models.Cart || mongoose.model('Cart', CartSchema);
