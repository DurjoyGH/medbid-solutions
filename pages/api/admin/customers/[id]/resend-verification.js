import dbConnect from '@/lib/mongodb';
import { recordAudit } from '@/lib/audit';
import User from '@/models/User';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';
import { generateOtp, otpExpiry } from '@/lib/auth/otp';
import { sendVerificationEmail } from '@/lib/email/emails';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Customer is already verified' });
    }

    user.verificationCode = generateOtp();
    user.verificationCodeExpiresAt = otpExpiry();
    await user.save();

    if (user.email) {
      await sendVerificationEmail(user.email, user.verificationCode);
    }

    await recordAudit(session, 'customer.verification_resent', 'User', user.email || id);
    res.status(200).json({ message: 'Verification email resent successfully' });
  } catch (error) {
    console.error('Error resending verification email:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
