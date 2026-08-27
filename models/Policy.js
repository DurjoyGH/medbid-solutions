import mongoose from "mongoose";

const PolicySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Policy || mongoose.model("Policy", PolicySchema);
