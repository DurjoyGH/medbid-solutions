// pages/api/auth/reset-password.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';
import { claimCodeAttempt, OTP_MAX_ATTEMPTS } from '@/lib/auth/otp';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

// One message for every bad code, so it never reveals whether an account exists.
const BAD_CODE = `Invalid or expired code. After ${OTP_MAX_ATTEMPTS} wrong tries, please request a new one.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email, code, newPassword } = req.body || {};
  const fail = (message) => res.status(400).json({ error: message, message });
  if (![email, code, newPassword].every((value) => typeof value === 'string' && value)) return fail('Email, code and new password are required.');
  if (newPassword.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(newPassword)) {
    return fail(`Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.`);
  }
  if (!(await allowRequest(res, [['codeCheckPerIp', clientIp(req)]]))) return;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+resetToken +resetTokenExpiry');
  if (!user || !user.resetToken || !user.resetTokenExpiry || new Date() > user.resetTokenExpiry) return fail(BAD_CODE);
  if (!(await claimCodeAttempt(User, user._id, 'resetAttempts')) || user.resetToken !== code.trim()) return fail(BAD_CODE);

  user.password = newPassword;
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  user.autoLoginToken = undefined;
  user.autoLoginTokenExpiresAt = undefined;
  await user.save();

  return res.status(200).json({ success: true, message: 'Password updated successfully. You can now sign in.' });
}
