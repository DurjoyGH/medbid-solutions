// pages/api/auth/reset-password.js
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

// NOTE (FR-002): On success, the password is updated (re-hashed by the
// User model's existing pre-save hook) and the reset code invalidated.
//
// GAP: FR-002's postcondition "all existing refresh tokens for the account
// are revoked, forcing re-login on other devices" is NOT implemented here.
// This app uses stateless NextAuth JWTs with no server-side session store,
// so there's nothing to revoke — a real fix needs a `tokenVersion` field on
// User, checked in the jwt callback and bumped on password reset, so old
// tokens fail verification. That's Step 3 (Backend) work.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  await connectDB();
  const { email, code, newPassword } = req.body;

  if (!email || !code || !newPassword) {
    return res.status(400).json({ success: false, message: "Email, code and new password are required." });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  // Same generic error for "no account" and "wrong code" — avoids leaking
  // account existence at the reset step too.
  if (!user || !user.resetToken || user.resetToken !== code) {
    return res.status(400).json({ success: false, message: "Invalid or expired code." });
  }

  if (!user.resetTokenExpiry || new Date() > user.resetTokenExpiry) {
    return res.status(400).json({ success: false, message: "This code has expired. Please request a new one." });
  }

  user.password = newPassword; // re-hashed by the pre-save hook
  user.resetToken = null;
  user.resetTokenExpiry = null;
  await user.save();

  return res.status(200).json({ success: true, message: "Password updated successfully. You can now sign in." });
}
