// Reads (GET) and updates (PUT, one section at a time) the store settings.
import Settings from '@/models/Settings';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { getSettings } from '@/lib/settings/server';
import { validateSettings } from '@/lib/settings/schema';
import { integrationStatus } from '@/lib/settings/integrations';
import { recordAudit } from '@/lib/audit';

export default adminRoute('Settings', {
  async GET(req, res) {
    return res.status(200).json({ settings: await getSettings(), integrations: integrationStatus() });
  },

  async PUT(req, res, session) {
    const { section, data } = req.body || {};
    const { values, errors } = validateSettings(section, data);
    if (Object.keys(errors).length) throw new HttpError(400, errors.form || 'Please fix the highlighted fields.', errors);

    const before = (await getSettings())[section];
    const changed = Object.keys(values).filter((field) => values[field] !== before[field]);

    if (changed.length) {
      const singleton = await Settings.getSingleton();
      const update = Object.fromEntries(changed.map((field) => [`${section}.${field}`, values[field]]));
      await Settings.updateOne({ _id: singleton._id }, { $set: { ...update, updatedBy: session.user.id } });

      const pick = (source) => Object.fromEntries(changed.map((field) => [field, source[field]]));
      await recordAudit(session, 'settings.updated', 'Settings', section, pick(before), pick(values));
    }

    return res.status(200).json({ settings: await getSettings() });
  },
});
