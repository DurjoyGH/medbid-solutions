import mongoose from "mongoose";

const ArchiveSchema = new mongoose.Schema({
  collectionRef: { type: mongoose.Schema.Types.ObjectId, ref: "Collection", required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  season: { type: String, required: true },
  launchedAt: { type: String },
  archivedAt: { type: String },
  tagline: { type: String },
  description: { type: String },
  coverImage: { type: String },
  gridImages: {
    type: [{ type: String }],
    validate: [
      function (val) { return val.length <= 2; },
      '{PATH} exceeds the limit of 2 images'
    ]
  }
}, { timestamps: true });

export default mongoose.models.Archive || mongoose.model("Archive", ArchiveSchema);
