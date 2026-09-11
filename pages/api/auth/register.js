// pages/api/auth/register.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sendVerificationEmail } from '@/lib/email/emails';
import { generateOtp, otpExpiry } from '@/lib/auth/otp';
import { EMAIL_PATTERN, PHONE_PATTERN, PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  await dbConnect();
  const { fullName, email, phone, password } = req.body;

  if (!fullName?.trim() || !email?.trim() || !phone?.trim() || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!EMAIL_PATTERN.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!PHONE_PATTERN.test(phone)) return res.status(400).json({ error: 'Enter a valid Bangladeshi phone number.' });
  if (password.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(password)) {
    return res.status(400).json({ error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.` });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedPhone = `+880${phone.replace(/^0/, '')}`.replace(/\s+/g, '');

  const existing = await User.findOne({ $or: [{ email: normalizedEmail }, { phone: normalizedPhone }] });
  if (existing) {
    // FR-001: unify to a single identity per verified contact method — never create a duplicate.
    if (existing.isVerified) {
      return res.status(409).json({ error: 'An account with this email or phone already exists. Please sign in instead.' });
    }
    existing.name = fullName.trim();
    existing.password = password;
    existing.verificationCode = generateOtp();
    existing.verificationCodeExpiresAt = otpExpiry();
    await existing.save();
    try { await sendVerificationEmail(existing.email, existing.verificationCode); } catch (e) { console.error('Verification email failed:', e); }
    return res.status(200).json({ success: true, email: existing.email, message: 'Verification code resent.' });
  }

  const verificationCode = generateOtp();
  const user = await User.create({
    name: fullName.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    password,
    verificationCode,
    verificationCodeExpiresAt: otpExpiry(),
  });

  try {
    await sendVerificationEmail(user.email, verificationCode);
  } catch (err) {
    console.error('Failed to send verification email:', err);
  }

  return res.status(201).json({ success: true, email: user.email, message: 'Account created. Please verify your email.' });
}
