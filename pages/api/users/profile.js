// pages/api/users/profile.js
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Address from '@/models/Address';
import { requireCustomer } from '@/lib/auth/rbac';
import { normalizePreferences, parsePreferenceChanges } from '@/lib/notifications/preferences';
import { syncSubscriber } from '@/lib/notifications/subscribers';
import { isShowableAvatar } from '@/lib/media/avatar';

// Which providers are linked is enough for the page; the ids at Google/Facebook stay on the server.
const toProfile = ({ oauthAccounts, ...user }) => ({ ...user, oauthProviders: (oauthAccounts || []).map((a) => a.provider), notificationPreferences: normalizePreferences(user.notificationPreferences) });

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;

  await dbConnect();

  if (req.method === 'GET') {
    const user = await User.findById(session.user.id).lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });
    const addresses = await Address.find({ user: user._id }).sort({ isDefault: -1, createdAt: -1 }).lean();
    return res.status(200).json({ ...toProfile(user), addresses });
  }

  if (req.method === 'PUT') {
    if ('email' in (req.body || {})) return res.status(400).json({ error: 'Email address cannot be changed.' });
    const { name, phone, image, preferredLocale, darkModeEnabled, notificationPreferences } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (phone !== undefined) update.phone = phone;
    if (image !== undefined) {
      // The photo is shown on this customer's reviews, so it cannot be a link to just anywhere.
      if (image !== '' && !isShowableAvatar(image)) return res.status(400).json({ error: 'Upload your photo here; links to other sites cannot be used.' });
      update.image = image;
    }
    if (preferredLocale !== undefined) update.preferredLocale = preferredLocale;
    if (darkModeEnabled !== undefined) update.darkModeEnabled = darkModeEnabled;
    let preferenceChanges = null;
    if (notificationPreferences !== undefined) {
      const changes = parsePreferenceChanges(notificationPreferences);
      if (!changes) return res.status(400).json({ error: 'Invalid notification preferences.' });
      preferenceChanges = changes;
      // Dot paths change only the switches sent, leaving the others untouched.
      for (const [key, value] of Object.entries(changes)) update[`notificationPreferences.${key}`] = value;
    }

    try {
      const updated = await User.findByIdAndUpdate(session.user.id, update, { new: true, runValidators: true }).lean();
      if (!updated) return res.status(404).json({ error: 'User not found.' });
      if (preferenceChanges) await syncSubscriber(updated.email, preferenceChanges);
      return res.status(200).json(toProfile(updated));
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
