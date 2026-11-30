// Emails a reply to the sender. The reply is saved only once the mail server
// has accepted it, so the history never shows a reply that was not sent.
import ContactInquiry from '@/models/ContactInquiry';
import NotificationLog from '@/models/NotificationLog';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { CONTACT_LIMITS, cleanText } from '@/lib/contact/schema';
import { findInquiry, toInquiry } from '@/lib/contact/server';
import { sendContactReplyEmail } from '@/lib/email/emails';

async function logReply(inquiry, failure) {
  try {
    await NotificationLog.create({
      channel: 'email',
      eventType: 'contact.reply',
      refId: inquiry._id,
      recipient: inquiry.email,
      status: failure ? 'failed' : 'sent',
      providerResponse: failure?.message || null,
    });
  } catch (err) {
    console.error('Notification log was not written:', err);
  }
}

export default adminRoute('Contact Inquiries', {
  async POST(req, res, session) {
    const raw = req.body?.message;
    const message = typeof raw === 'string' ? cleanText(raw) : '';
    if (!message) throw new HttpError(400, 'Write a reply first.');
    if (message.length > CONTACT_LIMITS.reply) throw new HttpError(400, `Keep the reply under ${CONTACT_LIMITS.reply} characters.`);

    const inquiry = await findInquiry(req.query.id);
    try {
      await sendContactReplyEmail(inquiry.email, inquiry.name, inquiry.subject || 'General Inquiry', inquiry.message, message);
    } catch (err) {
      console.error('Contact reply email failed:', err.message);
      await logReply(inquiry, err);
      throw new HttpError(502, 'The email could not be sent, so the reply was not saved. Please try again.');
    }
    await logReply(inquiry);

    const _id = inquiry._id;
    await ContactInquiry.updateOne({ _id }, { $push: { replies: { by: session.user.id, message, at: new Date() } } });
    await ContactInquiry.updateOne({ _id, assignedTo: null }, { assignedTo: session.user.id });
    await ContactInquiry.updateOne({ _id, status: 'Open' }, { status: 'In Progress' });
    await recordAudit(session, 'contact.replied', 'ContactInquiry', _id, null, { to: inquiry.email });

    return res.status(200).json(toInquiry(await findInquiry(req.query.id)));
  },
});
