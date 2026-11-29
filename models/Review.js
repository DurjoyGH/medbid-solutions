// models/Review.js
import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    // Only signed-in customers review now. A few older reviews have no account and
    // keep the name that was typed instead.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    guestName: { type: String, default: '', maxlength: 60 },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null }, // set only for a verified purchase
    rating: { type: Number, required: true, min: 1, max: 5 },
    reviewText: { type: String, default: '' },
    status: { type: String, enum: ['Pending Moderation', 'Approved', 'Rejected'], default: 'Pending Moderation' },
    // Embedded moderation history — low-volume, always read alongside the
    // review itself, so a separate collection would add an unneeded join.
    moderationHistory: [
      {
        action: { type: String, enum: ['Approved', 'Rejected', 'Edited', 'Removed'], required: true },
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', required: true },
        note: { type: String, default: '' },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

ReviewSchema.index({ user: 1, product: 1 }); // Removed { unique: true } so users can post multiple reviews
ReviewSchema.index({ product: 1, status: 1 });

// Keeps Product.averageRating/reviewCount in sync — avoids a live
// aggregation query on every product-page view.
ReviewSchema.post('save', async function () {
  const Product = mongoose.model('Product');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { product: this.product, status: 'Approved' } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(this.product, {
    averageRating: stats[0]?.avg || 0,
    reviewCount: stats[0]?.count || 0,
  });
});

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
