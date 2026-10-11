//models/PathaoToken.js

import mongoose from "mongoose";

const PathaoTokenSchema = new mongoose.Schema({
  // Which Pathao environment issued this token (sandbox vs production).
  base_url: { type: String, index: true },
  access_token: { type: String, required: true },
  refresh_token: { type: String, default: "" },
  expires_at: { type: Number, required: true },
});

export default mongoose.models.PathaoToken || mongoose.model("PathaoToken", PathaoTokenSchema);