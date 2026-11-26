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

// No index on items.*: a unique index there applies across the whole collection,
// so only one customer could ever save a given product. `user` (unique above)
// keeps one wishlist per customer, and /api/wishlist keeps its items distinct.

export default mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);
