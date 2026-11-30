// Public: authorised by the signed token in the confirmation email. POST only,
// because link scanners open every URL in an email.
import dbConnect from '@/lib/mongodb';
import { confirmSubscription } from '@/lib/notifications/subscribers';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await dbConnect();
    const { s, t } = req.body || {};
    if (!(await confirmSubscription(s, t))) {
      return res.status(400).json({ error: 'This link has already been used or has expired. If you need a new one, subscribe again at the bottom of any page.' });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Subscription confirmation failed:', err);
    return res.status(500).json({ error: 'Could not confirm right now. Please try again.' });
  }
}
