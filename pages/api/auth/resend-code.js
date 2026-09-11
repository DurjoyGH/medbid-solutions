// pages/api/auth/resend-code.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sendVerificationEmail } from '@/lib/email/emails';
import { generateOtp, otpExpiry } from '@/lib/auth/otp';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return res.status(404).json({ error: 'No account found with this email.' });
  if (user.isVerified) return res.status(200).json({ success: true, message: 'Account already verified.' });

  user.verificationCode = generateOtp();
  user.verificationCodeExpiresAt = otpExpiry();
  await user.save();

  try {
    await sendVerificationEmail(user.email, user.verificationCode);
  } catch (err) {
    console.error('Failed to resend verification email:', err);
    return res.status(500).json({ error: 'Failed to send email. Please try again shortly.' });
  }

  return res.status(200).json({ success: true, message: 'A new code has been sent.' });
}
