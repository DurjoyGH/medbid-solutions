// pages/api/auth/admin-password.js — public: authorised by the one-time link.
import dbConnect from '@/lib/mongodb';
import { redeemPasswordLink } from '@/lib/auth/adminInvite';
import { recordAudit } from '@/lib/audit';
import { ADMIN_PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id, token, password } = req.body || {};
  if (typeof password !== 'string' || password.length < ADMIN_PASSWORD_MIN_LENGTH || password.length > 72 || !PASSWORD_PATTERN.test(password)) {
    return res.status(400).json({ message: `Use ${ADMIN_PASSWORD_MIN_LENGTH}–72 characters, including a letter and a number.` });
  }

  try {
    await dbConnect();
    const account = await redeemPasswordLink(id, token, password);
    if (!account) return res.status(400).json({ message: 'This link is invalid or has expired. Ask for a new one.' });

    await recordAudit({ user: { id: String(account._id) } }, 'account.password_set', 'AdminUser', account.email);
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Setting admin password failed:', err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
}
