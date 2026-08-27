import mongoose from "mongoose";

const SectionSchema = new mongoose.Schema({
  image: { type: String, default: "" },
  title: { type: String, default: "" },
  content: { type: String, default: "" },
});

const ReadIntoSchema = new mongoose.Schema({
  slug: { type: String, enum: ["philosophy", "craftsmanship"], required: true, unique: true },
  title: { type: String, required: true },
  summary: { type: String, default: "" },
  coverImage1: { type: String, default: "" },
  coverImage2: { type: String, default: "" },
  sections: [SectionSchema],
  finalText: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.models.ReadInto || mongoose.model("ReadInto", ReadIntoSchema);
