// pages/api/auth/forgot-password.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sendPasswordResetEmail } from '@/lib/email/emails';
import { setResetCode } from '@/lib/auth/otp';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest, codeSendRules } from '@/lib/security/rateLimit';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) return res.status(400).json({ success: false, error: 'Email is required.' });
  // Counted before the account is looked up, which also slows anyone testing many addresses.
  if (!(await allowRequest(res, codeSendRules(email.trim(), clientIp(req))))) return;

  const fail = (status, message) => res.status(status).json({ success: false, error: message, message });

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return fail(404, 'No account found with this email.');

  setResetCode(user);
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, user.resetToken);
  } catch (err) {
    console.error('Failed to send password reset email:', err);
    return fail(500, 'We could not send the email. Please try again shortly.');
  }

  return res.status(200).json({ success: true, message: 'A password reset code has been sent to your email.' });
}
