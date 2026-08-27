import mongoose from "mongoose";

const CouponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["Percentage", "Fixed"], required: true },
    value: { type: Number, required: true },
    minOrder: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    expiry: { type: String }, // Stored as YYYY-MM-DD to easily bind to type="date"
    description: { type: String, default: "" },
    status: { type: String, enum: ["Active", "Inactive", "Expired"], default: "Active" },
  },
  { timestamps: true }
);

export default mongoose.models.Coupon || mongoose.model("Coupon", CouponSchema);
