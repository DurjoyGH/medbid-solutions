// models/BlogPost.js — a blog post. A draft may be unfinished; what is needed to publish is
// checked by lib/blog/schema.js (publishErrors).
import mongoose from 'mongoose';

const BlogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true },
    author: { type: String, default: 'MedBid Solutions Team' },
    coverImage: { type: String, default: '' },
    excerpt: { type: String, default: '' },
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
    publishedAt: { type: Date, default: Date.now }, // a future date means "scheduled"
  },
  { timestamps: true }
);

BlogPostSchema.index({ status: 1, publishedAt: -1 });
BlogPostSchema.index({ category: 1, status: 1 });

export default mongoose.models.BlogPost || mongoose.model('BlogPost', BlogPostSchema);
