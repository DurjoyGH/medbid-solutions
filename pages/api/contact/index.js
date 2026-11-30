// Public: the form on /contact.
import dbConnect from '@/lib/mongodb';
import ContactInquiry from '@/models/ContactInquiry';
import { CONTACT_LIMITS, EMAIL_PATTERN, cleanLine, cleanText } from '@/lib/contact/schema';
import { alertContactMessage } from '@/lib/notifications/adminAlerts';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

const LABELS = { name: 'Full name', email: 'Email address', phone: 'Phone number', subject: 'Subject', message: 'Message' };

export const config = { api: { bodyParser: { sizeLimit: '32kb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const fail = (error) => res.status(400).json({ error });

  const body = req.body || {};
  const input = {};
  for (const field of Object.keys(LABELS)) {
    if (body[field] != null && typeof body[field] !== 'string') return fail('Please check the form and try again.');
    input[field] = (field === 'message' ? cleanText : cleanLine)(body[field]);
    if (input[field].length > CONTACT_LIMITS[field]) return fail(`${LABELS[field]} must be ${CONTACT_LIMITS[field]} characters or fewer.`);
  }
  input.email = input.email.toLowerCase();

  if (!input.name) return fail('Full name is required.');
  if (!input.email) return fail('Email address is required.');
  if (!EMAIL_PATTERN.test(input.email)) return fail('Please enter a valid email address.');
  if (!input.message) return fail('Message cannot be empty.');

  try {
    await dbConnect();
    if (!(await allowRequest(res, [['contactPerIp', clientIp(req)], ['contactPerEmail', input.email]]))) return undefined;

    const inquiry = await ContactInquiry.create({ ...input, subject: input.subject || 'General Inquiry', status: 'Open' });
    // Not awaited: the sender should not wait for the mail server. Never throws.
    alertContactMessage(inquiry);
    return res.status(201).json({ success: true, message: 'Message sent! We will get back to you soon.' });
  } catch (err) {
    console.error('Contact submission error:', err);
    return res.status(500).json({ error: 'Failed to send your message. Please try again later.' });
  }
}
