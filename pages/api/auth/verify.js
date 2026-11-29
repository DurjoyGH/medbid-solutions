// pages/api/auth/verify.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import crypto from 'crypto';
import { claimCodeAttempt } from '@/lib/auth/otp';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email, code } = req.body || {};
  const fail = (status, message) => res.status(status).json({ error: message, message });
  if (typeof email !== 'string' || typeof code !== 'string' || !email || !code) return fail(400, 'Email and code are required.');
  if (!(await allowRequest(res, [['codeCheckPerIp', clientIp(req)]]))) return;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+verificationCode +verificationCodeExpiresAt');
  if (!user) return fail(404, 'No account found with this email.');
  if (user.isVerified) return res.status(200).json({ success: true, message: 'Account already verified.' });

  if (!user.verificationCode) return fail(400, 'Invalid verification code. Please request a new one.');
  if (!user.verificationCodeExpiresAt || new Date() > user.verificationCodeExpiresAt) {
    return fail(400, 'This code has expired. Please request a new one.');
  }
  if (!(await claimCodeAttempt(User, user._id, 'verificationAttempts'))) {
    return fail(429, 'Too many wrong codes. Please request a new one.');
  }
  if (user.verificationCode !== code.trim()) return fail(400, 'Invalid verification code.');

  const autoLoginToken = crypto.randomBytes(32).toString('hex');
  user.autoLoginToken = autoLoginToken;
  user.autoLoginTokenExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
  user.isVerified = true;
  user.verificationCode = undefined;
  user.verificationCodeExpiresAt = undefined;
  await user.save();

  return res.status(200).json({ success: true, message: 'Account verified successfully.', autoLoginToken });
}
