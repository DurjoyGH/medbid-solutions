import mongoose from "mongoose";

const SizeGuideSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    headers: { type: [String], default: [] },
    rows: { type: [[String]], default: [] },
    tips: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.SizeGuide || mongoose.model("SizeGuide", SizeGuideSchema);
