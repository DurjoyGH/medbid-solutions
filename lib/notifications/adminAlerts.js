// lib/notifications/adminAlerts.js — emails to the recipients listed in
// Settings > Notifications, each alert behind its own on/off switch.
// None of these throw: an alert must never fail an order or a sign-up.
import { button, details, heading, orderSummary, paragraph, quote } from '@/lib/email/blocks';
import { BRAND_NAME, siteLink } from '@/lib/email/config';
import { sendEmail } from '@/lib/email/mailer';
import { parseEmailList } from '@/lib/settings/schema';
import { getSettings } from '@/lib/settings/server';
import { formatPrice, formatStatus } from '@/utils/format';

const REASON = `You are receiving this because your address is listed for ${BRAND_NAME} store alerts.`;

export async function deliverToRecipients(recipients, { subject, blocks }) {
  const results = await Promise.allSettled(
    recipients.map((to) => sendEmail({ to, subject, preheader: subject, blocks, reason: REASON }))
  );
  results.filter((r) => r.status === 'rejected').forEach((r) => console.error(`Admin email "${subject}" failed:`, r.reason));
  return results.filter((r) => r.status === 'fulfilled').length;
}

async function sendAlert(toggle, build) {
  try {
    const { notifications } = await getSettings();
    const recipients = parseEmailList(notifications.alertRecipients);
    if (!notifications[toggle] || !recipients.length) return 0;
    return await deliverToRecipients(recipients, build());
  } catch (err) {
    console.error(`Admin alert "${toggle}" failed:`, err);
    return 0;
  }
}

const money = (value) => formatPrice(Number(String(value ?? 0)));
const customerName = (order) => order.shippingAddressSnapshot?.fullName || order.guestName || 'A customer';

const orderBlocks = (title, message, order) => [
  heading(title),
  paragraph(message),
  details([
    ['Order', `#${order.orderId}`],
    ['Customer', customerName(order)],
    ['Status', formatStatus(order.status)],
    ['Total', money(order.grandTotal)],
  ]),
  button('View orders', siteLink('/admin/orders')),
];

export const alertNewOrder = (order) =>
  sendAlert('newOrderAlerts', () => ({
    subject: `New order #${order.orderId}`,
    blocks: orderBlocks('New order', `${customerName(order)} has placed a new order.`, order),
  }));

export const alertOrderCancelled = (order, cancelledBy) =>
  sendAlert('refundAlerts', () => ({
    subject: `Order #${order.orderId} ${formatStatus(order.status).toLowerCase()}`,
    blocks: orderBlocks(`Order ${formatStatus(order.status).toLowerCase()}`, `This order was ${formatStatus(order.status).toLowerCase()} by ${cancelledBy}.`, order),
  }));

export const alertRefund = ({ orderNumber, status, amount, method }) =>
  sendAlert('refundAlerts', () => ({
    subject: `Refund processed for order #${orderNumber}`,
    blocks: [
      heading('Refund processed'),
      details([
        ['Order', `#${orderNumber}`],
        ['Result', status],
        ['Amount', amount ? money(amount) : 'Not recorded'],
        ['Method', method || 'Not recorded'],
      ]),
      button('View returns', siteLink('/admin/returns')),
    ],
  }));

/** items: [{ name, sku, quantity }] that have just reached the threshold. */
export const alertLowStock = (items) =>
  items.length
    ? sendAlert('lowStockAlerts', () => ({
        subject: items.length === 1 ? `Low stock: ${items[0].name}` : `Low stock: ${items.length} items`,
        blocks: [
          heading('Low stock'),
          paragraph('These items have reached your low stock threshold.'),
          details(items.map((item) => [`${item.name} (${item.sku})`, `${item.quantity} left`])),
          button('Manage products', siteLink('/admin/products')),
        ],
      }))
    : Promise.resolve(0);

export const alertNewCustomer = (customer) =>
  sendAlert('newCustomerAlerts', () => ({
    subject: 'New customer registration',
    blocks: [
      heading('New customer'),
      paragraph('A new customer has registered.'),
      details([
        ['Name', customer.name],
        ['Email', customer.email],
      ]),
      button('View customers', siteLink('/admin/customers')),
    ],
  }));

export const alertContactMessage = (inquiry) =>
  sendAlert('contactMessageAlerts', () => ({
    subject: `New contact message: ${inquiry.subject}`,
    blocks: [
      heading('New contact message'),
      paragraph('Someone has written to you through the contact form.'),
      details(
        [
          ['Name', inquiry.name],
          ['Email', inquiry.email],
          inquiry.phone && ['Phone', inquiry.phone],
          ['Subject', inquiry.subject],
        ].filter(Boolean)
      ),
      quote('Message:', inquiry.message),
      button('Read and reply', siteLink('/admin/contact')),
    ],
  }));
