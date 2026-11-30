// pages/api/email/unsubscribe.js — public: authorised by the signed token.
// POST unsubscribes (also what mail providers' one-click button sends).
// GET only redirects, because link scanners open every URL in an email.
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Subscriber from '@/models/Subscriber';
import { verifyUnsubscribeToken } from '@/lib/email/unsubscribe';
import { findMarketingOption } from '@/lib/notifications/preferences';
import { unsubscribe } from '@/lib/notifications/subscribers';

export default async function handler(req, res) {
  const { u: userId, c: category, t: token } = req.query;

  if (req.method === 'GET') {
    return res.redirect(303, `/unsubscribe?${new URLSearchParams({ u: userId ?? '', c: category ?? '', t: token ?? '' })}`);
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const option = findMarketingOption(category);
  if (!option || !verifyUnsubscribeToken(userId, category, token)) {
    return res.status(400).json({ error: 'This unsubscribe link is not valid.' });
  }

  try {
    await dbConnect();
    // The signed id is a customer account or a subscribe-box address.
    const owner = (await User.findById(userId).select('email').lean()) || (await Subscriber.findById(userId).select('email').lean());
    if (owner?.email) await unsubscribe(owner.email, [option.key]);
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Unsubscribe failed:', err);
    return res.status(500).json({ error: 'Could not unsubscribe. Please try again.' });
  }
}
