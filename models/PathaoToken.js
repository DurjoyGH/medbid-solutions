//models/PathaoToken.js

import mongoose from "mongoose";

const PathaoTokenSchema = new mongoose.Schema({
  access_token: { type: String, required: true },
  refresh_token: { type: String, required: true },
  expires_at: { type: Number, required: true },
});

export default mongoose.models.PathaoToken || mongoose.model("PathaoToken", PathaoTokenSchema);