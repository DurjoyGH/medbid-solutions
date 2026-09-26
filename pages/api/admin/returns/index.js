import dbConnect from '@/lib/mongodb';
import ReturnRequest from '@/models/ReturnRequest';
import Order from '@/models/Order';
import User from '@/models/User';
import AdminUser from '@/models/AdminUser';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const returns = await ReturnRequest.find({})
      .populate('order')
      .populate('user', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ _id: -1 });

    const formattedReturns = returns.map((r) => {
      let customerName = 'Guest';
      let customerEmail = 'No email';
      
      if (r.user) {
        customerName = r.user.name || 'Guest';
        customerEmail = r.user.email || 'No email';
      } else if (r.order) {
        customerName = r.order.guestName || 'Guest';
        customerEmail = r.order.guestEmail || r.order.guestPhone || 'No email';
      }

      const items = r.order?.items?.map(item => ({
        name: item.productNameSnapshot,
        size: item.sizeSnapshot || 'One Size',
        color: item.colorSnapshot || 'Default',
        price: item.unitPrice,
        quantity: item.quantity
      })) || [];

      return {
        id: r._id.toString(),
        orderId: r.order?.orderId || r.orderNumber,
        customerName,
        customerEmail,
        originalPaymentMethod: r.order?.paymentMethod || 'Unknown',
        reason: r.reason,
        details: r.details,
        status: r.status,
        requestedAt: r._id.getTimestamp().toISOString(),
        resolvedAt: r.resolvedAt,
        refundMethod: r.refundMethod,
        refundAmount: r.refundAmount,
        reviewedBy: r.reviewedBy?.name || null,
        items,
        history: r.history
      };
    });

    res.status(200).json(formattedReturns);
  } catch (error) {
    console.error('Error fetching returns:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
