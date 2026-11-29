// pages/api/auth/resend-code.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sendVerificationEmail } from '@/lib/email/emails';
import { setVerificationCode } from '@/lib/auth/otp';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest, codeSendRules } from '@/lib/security/rateLimit';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) return res.status(400).json({ error: 'Email is required.' });
  if (!(await allowRequest(res, codeSendRules(email.trim(), clientIp(req))))) return;

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return res.status(404).json({ error: 'No account found with this email.' });
  if (user.isVerified) return res.status(200).json({ success: true, message: 'Account already verified.' });

  setVerificationCode(user);
  await user.save();

  try {
    await sendVerificationEmail(user.email, user.verificationCode);
  } catch (err) {
    console.error('Failed to resend verification email:', err);
    return res.status(500).json({ error: 'Failed to send email. Please try again shortly.' });
  }

  return res.status(200).json({ success: true, message: 'A new code has been sent.' });
}
