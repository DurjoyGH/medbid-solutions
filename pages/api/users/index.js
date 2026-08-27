import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendVerificationEmail, sendAdminNewCustomerAlert } from "@/lib/email/emails";

export default async function handler(req, res) {
  await connectDB();

  if (req.method === "GET") {
    const users = await User.find({}).select("-password");
    return res.status(200).json({ success: true, data: users });
  }

  if (req.method === "POST") {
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
      password, 
      phone,
      verificationCode,
      verificationCodeExpiresAt
    });
    
    // Send email
    try {
      await sendVerificationEmail(email, verificationCode);
    } catch (error) {
      // We still return success but maybe log the error
    }

    try {
      await sendAdminNewCustomerAlert(user);
    } catch (e) {
      console.error("Failed to send admin new customer alert:", e);
    }

    const { password: _, ...safe } = user.toObject();

    return res.status(201).json({ success: true, data: safe });
  }

  res.status(405).json({ message: "Method not allowed" });
}