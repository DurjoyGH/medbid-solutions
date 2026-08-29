// pages/api/auth/forgot-password.js
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendPasswordResetEmail } from "@/lib/email/emails";

// NOTE (FR-002): Reuses the existing User.resetToken/resetTokenExpiry fields
// (already on the schema, previously unused) as a 4-digit OTP with a
// 5-minute expiry — mirroring the exact pattern already used for signup
// verification in verify.js / resend-code.js.
//
// Unlike those two routes (which do leak "User not found"), this endpoint
// always returns the same generic message regardless of whether the email
// exists, to avoid account-enumeration on the password-reset flow — the
// more sensitive of the two. Worth hardening verify/resend-code the same
// way in a future security pass.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  await connectDB();
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }

  const genericResponse = {
    success: true,
    message: "If an account exists for that email, a password reset code has been sent.",
  };

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    return res.status(200).json(genericResponse);
  }

  const resetCode = Math.floor(1000 + Math.random() * 9000).toString();
  user.resetToken = resetCode;
  user.resetTokenExpiry = new Date(Date.now() + 5 * 60 * 1000);
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, resetCode);
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    // Still return the generic response — don't leak delivery failures either.
  }

  return res.status(200).json(genericResponse);
}
