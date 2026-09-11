// models/Homepage.js
import mongoose from 'mongoose';

const HomepageSchema = new mongoose.Schema(
  {
    announcement: {
      text: { type: String, default: 'Free delivery inside Dhaka on orders over ৳2,000' },
    },
    hero: {
      eyebrow: { type: String, default: '' },
      headline: { type: String, default: '' },
      subcopy: { type: String, default: '' },
      searchPlaceholder: { type: String, default: '' },
    },
    heroQuickLinks: [{ label: String, href: String, _id: false }],
    heroStats: [{ label: String, value: String, _id: false }],
    // References real Category docs rather than duplicating name/slug —
    // `visible`/`order` control the homepage strip only.
    categorySelection: [
      {
        category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
        image: { type: String, default: '' },
        visible: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        _id: false,
      },
    ],
    dealsPromo: {
      heading: { type: String, default: '' },
      ctaLabel: { type: String, default: '' },
      ctaLink: { type: String, default: '' },
      panels: [{ image: String, alt: String, _id: false }],
    },
    trustBadges: [
      {
        icon: { type: String, enum: ['Truck', 'CreditCard', 'RotateCcw', 'ShieldCheck'], required: true },
        title: { type: String, required: true },
        description: { type: String, default: '' },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

HomepageSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

export default mongoose.models.Homepage || mongoose.model('Homepage', HomepageSchema);
