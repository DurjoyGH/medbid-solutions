// models/Wishlist.js
import mongoose from 'mongoose';

const WishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', default: null },
        addedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

// A plain unique index on (product, variant) would still let a customer
// wishlist the same variant-less product twice, since MongoDB treats every
// null as distinct — exactly the gap the DB Design doc calls out. Two
// indexes close it: one for variant-specific items, one partial index
// specifically for variant-less ones.
WishlistSchema.index({ 'items.product': 1, 'items.variant': 1 }, { unique: true, sparse: true });
WishlistSchema.index(
  { 'items.product': 1 },
  { unique: true, partialFilterExpression: { 'items.variant': null } }
);

export default mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);
