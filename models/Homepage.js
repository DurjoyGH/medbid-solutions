import mongoose from "mongoose";

const homepageSchema = new mongoose.Schema({
  announcement: {
    text: String
  },
  hero: {
    videoUrl: String,
    posterImage: String
  },
  readyToWear: {
    heading: String,
    ctaLabel: String,
    ctaLink: String,
    textColor: String,
    panels: [{
      image: String,
      alt: String
    }]
  },
  collections: [{
    title: String,
    image: String,
    href: String
  }],
  archives: [{
    label: String,
    season: String,
    image: String,
    href: String
  }]
}, { timestamps: true });

export default mongoose.models.Homepage || mongoose.model("Homepage", homepageSchema);
