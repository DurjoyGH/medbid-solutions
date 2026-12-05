// pages/api/users/password.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { requireCustomer } from '@/lib/auth/rbac';
import { allowRequest } from '@/lib/security/rateLimit';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';

export default async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });

  const session = await requireCustomer(req, res);
  if (!session) return;

  await dbConnect();
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password are required.' });
  }
  if (newPassword.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(newPassword)) {
    return res.status(400).json({ error: `New password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.` });
  }
  // Someone holding a signed-in browser must not be able to guess the current password endlessly.
  if (!(await allowRequest(res, [['passwordChangePerUser', session.user.id]]))) return;

  const user = await User.findById(session.user.id).select('+password');
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const valid = await user.comparePassword(currentPassword);
  if (!valid) return res.status(400).json({ error: 'Current password is incorrect.' });

  user.password = newPassword;
  await user.save();

  return res.status(200).json({ success: true, message: 'Password updated successfully.' });
}
