// Public: the subscribe box. Only emails a confirmation link; nothing else is
// sent to the address until its owner clicks it.
import dbConnect from '@/lib/mongodb';
import { CONTACT_LIMITS, EMAIL_PATTERN, cleanLine } from '@/lib/contact/schema';
import { requestSubscription, sendConfirmation } from '@/lib/notifications/subscribers';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

// The same answer whether or not the address is known, so the box cannot be used
// to find out who is a customer.
const ANSWER = 'Check your inbox for a link to confirm. If you are already subscribed, no email is sent.';

export const config = { api: { bodyParser: { sizeLimit: '4kb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const raw = req.body?.email;
  const email = typeof raw === 'string' ? cleanLine(raw).toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email) || email.length > CONTACT_LIMITS.email) {
    return res.status(400).json({ error: 'Enter a valid email address, like name@example.com.' });
  }

  try {
    await dbConnect();
    if (!(await allowRequest(res, [['subscribePerIp', clientIp(req)], ['subscribePerEmail', email]]))) return undefined;

    const subscriber = await requestSubscription(email);
    // Not awaited: the answer must not take longer for one address than another.
    if (subscriber) sendConfirmation(subscriber);
    return res.status(202).json({ message: ANSWER });
  } catch (err) {
    console.error('Subscribe failed:', err);
    return res.status(500).json({ error: 'Could not subscribe right now. Please try again.' });
  }
}
