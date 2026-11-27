import dbConnect from '@/lib/mongodb';
import { recordAudit } from '@/lib/audit';
import User from '@/models/User';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== 'PUT') {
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

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpiresAt = undefined;
    await user.save();
    await recordAudit(session, 'customer.verified', 'User', user.email || id);

    res.status(200).json({ message: 'Customer marked as verified successfully', user });
  } catch (error) {
    console.error('Error verifying customer:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
