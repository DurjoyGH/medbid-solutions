import crypto from 'crypto';
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  await connectDB();
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ success: false, message: "Email and code are required." });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  if (user.isVerified) {
    return res.status(400).json({ success: false, message: "Email is already verified." });
  }

  if (user.verificationCode !== code) {
    return res.status(400).json({ success: false, message: "Invalid verification code." });
  }

  if (user.verificationCodeExpiresAt && new Date() > user.verificationCodeExpiresAt) {
    return res.status(400).json({ success: false, message: "Verification code has expired. Please request a new one." });
  }

  const autoLoginToken = crypto.randomBytes(32).toString('hex');

  // Mark as verified
  user.isVerified = true;
  user.verificationCode = null;
  user.verificationCodeExpiresAt = null;
  user.autoLoginToken = autoLoginToken;
  await user.save();

  return res.status(200).json({ success: true, message: "Email successfully verified.", autoLoginToken });
}
