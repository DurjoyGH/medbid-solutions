import dbConnect from '@/lib/mongodb';
import { alertRefund } from '@/lib/notifications/adminAlerts';
import { recordAudit } from '@/lib/audit';
import ReturnRequest from '@/models/ReturnRequest';
import RefundRecord from '@/models/RefundRecord'; // Optional for future integration
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const adminId = session.user.id;
    const adminName = session.user.name || 'Admin';

    const { status, refundMethod, refundAmount, action, note } = req.body;

    const returnRequest = await ReturnRequest.findById(id);
    if (!returnRequest) {
      return res.status(404).json({ message: 'Return request not found' });
    }

    const before = { status: returnRequest.status };

    // Update fields
    if (status) returnRequest.status = status;
    if (refundMethod !== undefined) returnRequest.refundMethod = refundMethod;
    if (refundAmount !== undefined) returnRequest.refundAmount = refundAmount;
    
    // Set reviewedBy and resolvedAt for terminal states or approvals
    if (['Approved', 'Rejected', 'Store Credit Issued', 'Refunded'].includes(status)) {
      if (!returnRequest.reviewedBy) {
        returnRequest.reviewedBy = adminId;
      }
      if (['Rejected', 'Store Credit Issued', 'Refunded'].includes(status)) {
        returnRequest.resolvedAt = new Date();
      }
    }

    // Add to history
    if (action) {
      returnRequest.history.push({
        action,
        by: adminName,
        note: note || '',
        at: new Date()
      });
    }

    await returnRequest.save();

    await recordAudit(session, 'return.updated', 'ReturnRequest', returnRequest.orderNumber, before, { status: returnRequest.status, refundMethod, refundAmount, note });
    if (before.status !== returnRequest.status && ['Refunded', 'Store Credit Issued'].includes(returnRequest.status)) {
      await alertRefund({
        orderNumber: returnRequest.orderNumber,
        status: returnRequest.status,
        amount: returnRequest.refundAmount,
        method: returnRequest.refundMethod,
      });
    }

    res.status(200).json({ message: 'Return request updated successfully', returnRequest });
  } catch (error) {
    console.error('Error updating return request:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
