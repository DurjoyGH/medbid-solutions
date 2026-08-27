import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    city: { type: String, default: "Dhaka" },
    country: { type: String, default: "Bangladesh" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true },
    verified: { type: Boolean, default: true },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Review || mongoose.model("Review", ReviewSchema);
