// pages/api/users/index.js — public sign-up, and nothing else. Listing, reading,
// editing and deleting accounts are not offered here: a customer manages their
// own through /api/users/profile, staff through /api/admin/*.
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendVerificationEmail } from "@/lib/email/emails";
import { alertNewCustomer } from "@/lib/notifications/adminAlerts";
import { setVerificationCode } from "@/lib/auth/otp";
import { clientIp } from "@/lib/security/clientIp";
import { allowRequest, codeSendRules } from "@/lib/security/rateLimit";
import { EMAIL_PATTERN, PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from "@/constants/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  await connectDB();
  const { name, email, password, phone } = req.body || {};
  const fail = (status, message) => res.status(status).json({ success: false, message });

  if (![name, email, password].every((value) => typeof value === "string" && value.trim())) {
    return fail(400, "Name, email and password are required");
  }
  const address = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(address)) return fail(400, "Enter a valid email address.");
  if (password.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(password)) {
    return fail(400, `Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.`);
  }
  const ip = clientIp(req);
  if (!(await allowRequest(res, [["signupPerIp", ip]]))) return;

  const existing = await User.findOne({ email: address });
  if (existing) return fail(409, "Email already in use");
  if (!(await allowRequest(res, codeSendRules(address, ip)))) return;

  // Password is hashed by the pre-save hook in the model
  const user = new User({ name, email: address, phone: typeof phone === "string" ? phone : undefined, password });
  const verificationCode = setVerificationCode(user);
  await user.save();

  // Send email
  try {
    await sendVerificationEmail(user.email, verificationCode);
  } catch (error) {
    console.error("Failed to send verification email:", error);
  }

  await alertNewCustomer(user);

  // Name only what may be returned: the document also holds the verification
  // code, which must reach the customer by email alone.
  return res.status(201).json({ success: true, data: { _id: user._id, name: user.name, email: user.email } });
}
