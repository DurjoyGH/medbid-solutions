// pages/api/auth/verify.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Email and code are required.' });

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+verificationCode +verificationCodeExpiresAt');
  if (!user) return res.status(404).json({ error: 'No account found with this email.' });
  if (user.isVerified) return res.status(200).json({ success: true, message: 'Account already verified.' });

  if (!user.verificationCode || user.verificationCode !== code) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }
  if (!user.verificationCodeExpiresAt || new Date() > user.verificationCodeExpiresAt) {
    return res.status(400).json({ error: 'This code has expired. Please request a new one.' });
  }

  const autoLoginToken = crypto.randomBytes(32).toString('hex');
  user.autoLoginToken = autoLoginToken;
  user.autoLoginTokenExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
  user.isVerified = true;
  user.verificationCode = undefined;
  user.verificationCodeExpiresAt = undefined;
  await user.save();

  return res.status(200).json({ success: true, message: 'Account verified successfully.', autoLoginToken });
}
