// pages/api/contact/index.js
import dbConnect from '@/lib/mongodb';
import ContactInquiry from '@/models/ContactInquiry';
import { clientIp } from '@/lib/security/clientIp';
import { allowRequest } from '@/lib/security/rateLimit';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  await dbConnect();

  try {
    const { name, email, subject, message, phone } = req.body || {};

    if ([name, email, subject, message, phone].some((value) => value != null && typeof value !== 'string')) {
      return res.status(400).json({ error: 'Please check the form and try again.' });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    if (!(await allowRequest(res, [['contactPerIp', clientIp(req)], ['contactPerEmail', email.trim()]]))) return;

    const inquiry = await ContactInquiry.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      subject: (subject || '').trim() || 'General Inquiry',
      message: message.trim(),
      status: 'Open',
    });

    return res.status(201).json({
      success: true,
      message: 'Message sent! We will get back to you soon.',
      inquiryId: inquiry._id.toString(),
    });
  } catch (err) {
    console.error('Contact submission error:', err);
    return res.status(500).json({ error: 'Failed to send your message. Please try again later.' });
  }
}
