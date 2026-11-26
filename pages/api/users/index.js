// pages/api/users/index.js — public sign-up, and nothing else. Listing, reading,
// editing and deleting accounts are not offered here: a customer manages their
// own through /api/users/profile, staff through /api/admin/*.
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendVerificationEmail, sendAdminNewCustomerAlert } from "@/lib/email/emails";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  await connectDB();
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Name, email and password are required" });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ success: false, message: "Email already in use" });
  }

  // Generate 4 digit code
  const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
  const verificationCodeExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  // Password is hashed by the pre-save hook in the model
  const user = await User.create({
    name,
    email,
    phone,
    password,
    verificationCode,
    verificationCodeExpiresAt,
  });

  // Send email
  try {
    await sendVerificationEmail(email, verificationCode);
  } catch (error) {
    console.error("Failed to send verification email:", error);
  }

  try {
    await sendAdminNewCustomerAlert(user);
  } catch (e) {
    console.error("Failed to send admin new customer alert:", e);
  }

  // Name only what may be returned: the document also holds the verification
  // code, which must reach the customer by email alone.
  return res.status(201).json({ success: true, data: { _id: user._id, name: user.name, email: user.email } });
}
