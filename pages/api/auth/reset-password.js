// pages/api/auth/reset-password.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) return res.status(400).json({ error: 'Email, code and new password are required.' });
  if (newPassword.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(newPassword)) {
    return res.status(400).json({ error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.` });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+resetToken +resetTokenExpiry');
  if (!user || !user.resetToken || user.resetToken !== code) {
    return res.status(400).json({ error: 'Invalid or expired code.' });
  }
  if (!user.resetTokenExpiry || new Date() > user.resetTokenExpiry) {
    return res.status(400).json({ error: 'This code has expired. Please request a new one.' });
  }

  user.password = newPassword;
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();

  return res.status(200).json({ success: true, message: 'Password updated successfully. You can now sign in.' });
}
