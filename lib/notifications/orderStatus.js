// lib/notifications/orderStatus.js — decides who hears about an order status
// change, so every route that changes status follows the same rules.
import User from '@/models/User';
import { sendOrderStatusUpdateEmail } from '@/lib/email/emails';
import { normalizePreferences } from './preferences';

/**
 * Never throws: a mail problem must not fail the status change.
 * @returns {Promise<boolean>} whether an email was sent.
 */
export async function notifyOrderStatus(order) {
  try {
    let recipient = order.guestEmail || order.customerEmail;

    if (order.user) {
      const user = await User.findById(order.user._id || order.user).select('email notificationPreferences').lean();
      if (!user) return false;
      // A cancellation is always sent: the customer must know the order is not coming.
      const isCancellation = String(order.status).toLowerCase() === 'cancelled';
      if (!isCancellation && !normalizePreferences(user.notificationPreferences).orderUpdates) return false;
      recipient = user.email;
    }

    if (!recipient) return false;
    await sendOrderStatusUpdateEmail(recipient, order);
    return true;
  } catch (err) {
    console.error(`Status email for order ${order.orderId} failed:`, err);
    return false;
  }
}
