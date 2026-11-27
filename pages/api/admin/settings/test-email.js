// Sends a test message to the saved alert recipients.
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { getSettings } from '@/lib/settings/server';
import { parseEmailList } from '@/lib/settings/schema';
import { deliverToRecipients } from '@/lib/notifications/adminAlerts';
import { heading, paragraph } from '@/lib/email/blocks';
import { recordAudit } from '@/lib/audit';

const WAIT_MS = 30 * 1000;
let lastSentAt = 0;

export default adminRoute('Settings', {
  async POST(req, res, session) {
    const recipients = parseEmailList((await getSettings()).notifications.alertRecipients);
    if (!recipients.length) throw new HttpError(400, 'Save at least one alert recipient first.');
    if (Date.now() - lastSentAt < WAIT_MS) throw new HttpError(429, 'Please wait 30 seconds between test emails.');
    lastSentAt = Date.now();

    const delivered = await deliverToRecipients(recipients, {
      subject: 'Test email from your store',
      blocks: [heading('Email is working'), paragraph('This is a test sent from Settings. Store alerts will arrive at this address.')],
    });
    if (!delivered) throw new HttpError(502, 'The mail server did not accept the message. Check EMAIL_USER and EMAIL_PASSWORD.');

    await recordAudit(session, 'settings.test_email', 'Settings', 'notifications', null, { delivered, of: recipients.length });
    return res.status(200).json({ delivered, total: recipients.length });
  },
});
