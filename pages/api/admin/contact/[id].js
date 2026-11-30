// Changes a message's status, or assigns it to the signed-in admin.
import ContactInquiry from '@/models/ContactInquiry';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { INQUIRY_STATUSES } from '@/lib/contact/schema';
import { findInquiry, toInquiry } from '@/lib/contact/server';

export default adminRoute('Contact Inquiries', {
  async PUT(req, res, session) {
    const { status, assignToMe } = req.body || {};
    if (status !== undefined && !INQUIRY_STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');
    if (status === undefined && assignToMe !== true) throw new HttpError(400, 'Nothing to change.');

    const before = await findInquiry(req.query.id);
    const update = {};
    if (status) update.status = status;
    if (assignToMe === true) {
      update.assignedTo = session.user.id;
      if (!status && before.status === 'Open') update.status = 'In Progress';
    }
    await ContactInquiry.updateOne({ _id: before._id }, update);

    const after = await findInquiry(req.query.id);
    await recordAudit(
      session,
      assignToMe === true ? 'contact.assigned' : 'contact.status_changed',
      'ContactInquiry',
      before._id,
      { status: before.status, assignedTo: before.assignedTo?.name || null },
      { status: after.status, assignedTo: after.assignedTo?.name || null }
    );
    return res.status(200).json(toInquiry(after));
  },
});
