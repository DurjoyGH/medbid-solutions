// pages/api/users/profile.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Address from '@/models/Address';
import { requireCustomer } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;

  await dbConnect();

  if (req.method === 'GET') {
    const user = await User.findById(session.user.id).lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });
    const addresses = await Address.find({ user: user._id }).sort({ isDefault: -1, createdAt: -1 }).lean();
    return res.status(200).json({ ...user, addresses });
  }

  if (req.method === 'PUT') {
    const { name, email, phone, image, preferredLocale, darkModeEnabled, notificationPreferences } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (email !== undefined) update.email = email.toLowerCase().trim();
    if (phone !== undefined) update.phone = phone;
    if (image !== undefined) update.image = image;
    if (preferredLocale !== undefined) update.preferredLocale = preferredLocale;
    if (darkModeEnabled !== undefined) update.darkModeEnabled = darkModeEnabled;
    if (notificationPreferences !== undefined) update.notificationPreferences = notificationPreferences;

    try {
      const updated = await User.findByIdAndUpdate(session.user.id, update, { new: true, runValidators: true }).lean();
      return res.status(200).json(updated);
    } catch (err) {
      if (err.code === 11000) return res.status(409).json({ error: 'That email or phone is already in use.' });
      return res.status(400).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
