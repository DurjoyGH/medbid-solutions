import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendVerificationEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  await connectDB();
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  if (user.isVerified) {
    return res.status(400).json({ success: false, message: "Email is already verified." });
  }

  // Generate a new 4 digit code and set expiry to 5 minutes
  const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
  const verificationCodeExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

  user.verificationCode = verificationCode;
  user.verificationCodeExpiresAt = verificationCodeExpiresAt;
  await user.save();

  try {
    await sendVerificationEmail(email, verificationCode);
    return res.status(200).json({ success: true, message: "Verification code resent successfully." });
  } catch (error) {
    console.error("Failed to resend verification email:", error);
    return res.status(500).json({ success: false, message: "Failed to send email. Please try again." });
  }
}
