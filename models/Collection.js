//models/Collection.js

import mongoose from "mongoose";

const CollectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    season: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["Draft", "Scheduled", "Published"], default: "Draft" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Collection || mongoose.model("Collection", CollectionSchema);