// models/BlogPost.js
import mongoose from 'mongoose';

const BlogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true },
    author: { type: String, default: 'MedBid Solutions Team' },
    coverImage: { type: String, required: true },
    excerpt: { type: String, required: true },
    sections: [
      {
        title: { type: String, default: '' },
        image: { type: String, default: '' },
        content: { type: String, default: '' },
        _id: false,
      },
    ],
    closingText: { type: String, default: '' },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' }, // FR-026's publish/unpublish
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

BlogPostSchema.index({ status: 1, publishedAt: -1 });
BlogPostSchema.index({ category: 1, status: 1 });

export default mongoose.models.BlogPost || mongoose.model('BlogPost', BlogPostSchema);
