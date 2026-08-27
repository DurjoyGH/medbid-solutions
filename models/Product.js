//models/Product.js

import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    collection: { type: mongoose.Schema.Types.ObjectId, ref: "Collection", default: null },
    type: { type: String, default: "" },
    price: { type: Number, required: true },
    salePrice: { type: Number, default: null },
    description: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    materials: { type: String, default: "" },
    care: { type: [String], default: [] },
    specifications: { type: [String], default: [] },
    sizeGuide: {
      headers: { type: [String], default: [] },
      rows: { type: [[String]], default: [] },
      tips: { type: String, default: "" }
    },
    estimatedDelivery: { type: String, default: "" },
    shippingNotice: { type: String, default: "" },
    returnPolicy: { type: String, default: "No return is possible after purchasing the product." },
    colors: { type: [String], default: [] },
    sizes: [
      {
        size: { type: String, required: true },
        quantity: { type: Number, default: 0, min: 0 }
      }
    ],
    images: { type: [String], default: [] },
    stock: { type: String, enum: ["in-stock", "low-stock", "out-of-stock"], default: "in-stock" },
    status: { type: String, enum: ["Draft", "Active", "Coming Soon", "Sold Out"], default: "Draft" },
    isNew: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    source: { type: String, enum: ["manual", "bulk"], default: "manual" },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);