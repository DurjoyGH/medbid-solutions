import mongoose from "mongoose";

const LoginActivitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    email: { type: String, required: true },
    ipAddress: { type: String },
    browser: { type: String },
    os: { type: String },
    deviceType: { type: String },
    success: { type: Boolean, required: true },
    reason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.LoginActivity || mongoose.model("LoginActivity", LoginActivitySchema);
