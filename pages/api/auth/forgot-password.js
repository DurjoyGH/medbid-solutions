// pages/api/auth/forgot-password.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sendPasswordResetEmail } from '@/lib/email/emails';
import { generateOtp, otpExpiry } from '@/lib/auth/otp';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, error: 'Email is required.' });

  const genericResponse = { success: true, message: 'If an account exists for that email, a password reset code has been sent.' };

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return res.status(200).json(genericResponse);

  user.resetToken = generateOtp();
  user.resetTokenExpiry = otpExpiry();
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, user.resetToken);
  } catch (err) {
    console.error('Failed to send password reset email:', err);
  }

  return res.status(200).json(genericResponse);
}
