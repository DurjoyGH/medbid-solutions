import mongoose from "mongoose";

const ScheduleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    collectionId: { type: mongoose.Schema.Types.ObjectId, ref: "Collection", default: null },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    launchDate: { type: String, required: true },
    launchTime: { type: String, default: "" },
    status: { type: String, enum: ["Draft", "Scheduled", "Active"], default: "Scheduled" },
    productStatus: { type: String, enum: ["Coming Soon", "Sold Out"], default: "Coming Soon" },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    notes: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.models.Schedule || mongoose.model("Schedule", ScheduleSchema);
