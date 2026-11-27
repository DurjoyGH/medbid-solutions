// models/Product.js
import mongoose from 'mongoose';
import { money, MONEY_SCHEMA_OPTIONS } from './shared/money.js';

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true }, // base/parent SKU prefix; variants carry their own SKU

    // Denormalized dual-reference: `category` is the specific leaf/
    // subcategory (e.g. "Audio"); `rootCategory` is the top-level parent
    // (e.g. "Electronics"), stored redundantly so category-page filtering
    // doesn't require a recursive parent lookup on every product query —
    // an explicit, justified denormalization in the same spirit as the DB
    // Design doc's own documented exceptions (Section 2.2).
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    rootCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },

    price: money({ required: true }),
    salePrice: money({ default: null }),
    currency: { type: String, default: 'BDT' },
    weight: { type: Number, default: null }, // kg — used for shipping cost calculation

    description: [{ type: String }],
    shortDescription: [{ type: String }],
    materials: [{ type: String }],
    care: [{ type: String }],
    specifications: [{ type: String }],
    benefits: [{ type: String }],
    useCases: [{ type: String }],

    // Per-product size/spec guide (NOT a shared per-category chart — a
    // laptop's storage comparison and a jacket's size chart share nothing).
    sizeGuide: {
      headers: [{ type: String }],
      rows: [[{ type: String }]],
      tips: { type: String, default: '' },
    },

    // Optional per-product overrides; fall back to Settings-level defaults
    // at the application layer when blank.
    estimatedDelivery: { type: String, default: '' },
    shippingNotice: { type: String, default: '' },
    returnPolicy: { type: String, default: '' },

    colors: [{ type: String }], // free-text, validated against color-name-list at the app layer

    images: [
      {
        url: { type: String, required: true },
        altText: { type: String, default: '' },
        displayOrder: { type: Number, default: 0 },
        variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', default: null },
        _id: false,
      },
    ],

    status: { type: String, enum: ['Draft', 'Active', 'Coming Soon', 'Sold Out', 'Archived'], default: 'Draft' },
    isNew: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },

    clicks: { type: Number, default: 0 },
    announcedAt: { type: Date, default: null }, // set once "New Arrivals" subscribers have been emailed

    // Maintained rollup — avoids a live aggregation query on every
    // product-page view, matching the DB Design doc's stated rationale for
    // product_rating_summary exactly. Recalculated on review
    // approve/edit/remove (Review.js post-save hook).
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  MONEY_SCHEMA_OPTIONS
);

ProductSchema.index({ category: 1, status: 1 });
ProductSchema.index({ rootCategory: 1, status: 1 });
ProductSchema.index({ brand: 1, status: 1 });
ProductSchema.index({ isBestSeller: 1, status: 1 });
ProductSchema.index({ isNew: 1, status: 1 });
ProductSchema.index({ name: 'text', description: 'text' }); // FR-023 full-text search
ProductSchema.pre('validate', function (next) {
  if (this.salePrice != null && this.price != null && Number(this.salePrice) >= Number(this.price)) {
    return next(new Error('salePrice must be less than price.'));
  }
  next();
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);