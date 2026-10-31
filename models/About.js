// models/About.js
import mongoose from 'mongoose';

const AboutSchema = new mongoose.Schema(
  {
    title: { type: String, default: 'About MedBid Solutions' },
    subtitle: { type: String, default: '' },
    body: { type: String, default: '' },
    missionStatement: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.About || mongoose.model('About', AboutSchema);
