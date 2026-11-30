// lib/email/emails.js — every email the store sends. Content only: layout is in
// ./template, delivery in ./mailer.
import { serializeOrder } from '@/lib/services/orderService';
import { formatDateTime, formatPrice, formatStatus } from '@/utils/format';
import { button, codeBox, couponCard, details, heading, note, orderSummary, paragraph, productCard, quote, strong } from './blocks';
import { BRAND_NAME, siteLink } from './config';
import { sendEmail } from './mailer';
import { unsubscribeLinks } from './unsubscribe';

const ACCOUNT_REASON = `You are receiving this email because of activity on your ${BRAND_NAME} account.`;
const ORDER_REASON = `You are receiving this email because you placed an order with ${BRAND_NAME}.`;

const greeting = (name) => (name ? `Hi ${name},` : 'Hi there,');

// ─── Orders ──────────────────────────────────────────────────────────────────

const STATUS_MESSAGES = {
  confirmed: 'We have confirmed your order and are getting it ready.',
  processing: 'We are preparing your order.',
  shipped: 'Your order has left our warehouse and is on its way.',
  out_for_delivery: 'Your order is out for delivery today.',
  delivered: 'Your order has been delivered. We hope you enjoy it.',
  cancelled: 'Your order has been cancelled.',
  returned: 'Your return has been recorded.',
};

function orderBlocks(order) {
  const data = serializeOrder(order);

  const items = data.items.map((item) => ({
    name: item.name,
    meta: [item.colorLabel, item.sizeLabel, `Qty ${item.quantity}`].filter(Boolean).join(' · '),
    amount: formatPrice(item.price * item.quantity),
  }));

  const totals = [
    ['Subtotal', formatPrice(data.subtotal)],
    data.discountTotal > 0 && ['Discount', `-${formatPrice(data.discountTotal)}`],
    ['Shipping', formatPrice(data.shippingCost)],
    data.taxTotal > 0 && ['Tax', formatPrice(data.taxTotal)],
  ].filter(Boolean);

  return [
    details([
      ['Order', `#${data.orderId}`],
      ['Status', formatStatus(data.status)],
      ['Placed', formatDateTime(data.placedAt)],
    ]),
    orderSummary({ items, totals, grandTotal: formatPrice(data.grandTotal) }),
  ];
}

/** Registered customers get an account link; guests get public tracking. */
const orderButton = (order) =>
  order.user ? button('View your order', siteLink('/account/orders')) : button('Track your order', siteLink('/track-order'));

const orderLinks = (order) => (order.user ? [{ label: 'Email preferences', url: siteLink('/account/settings') }] : []);

function sendOrderEmail(to, order, { subject, preheader, title, message, closing }) {
  return sendEmail({
    to,
    subject,
    preheader,
    reason: ORDER_REASON,
    links: orderLinks(order),
    blocks: [heading(title), paragraph(message), ...orderBlocks(order), orderButton(order), closing && note(closing)],
  });
}

export const sendOrderConfirmationEmail = (to, order) =>
  sendOrderEmail(to, order, {
    subject: `Order confirmation #${order.orderId}`,
    preheader: `Thanks for your order. Here is your summary.`,
    title: 'Thanks for your order',
    message: `We have received your order and will email you as it progresses.`,
    closing: 'You pay when your order arrives if you chose Cash on Delivery.',
  });

export const sendOrderCancellationEmail = (to, order) =>
  sendOrderEmail(to, order, {
    subject: `Order #${order.orderId} cancelled`,
    preheader: 'Your order has been cancelled.',
    title: 'Order cancelled',
    message: 'Your order has been cancelled as requested.',
    closing: 'If you already paid, your refund will be processed shortly. Contact us if you have any questions.',
  });

export const sendOrderStatusUpdateEmail = (to, order) => {
  const status = String(order.status).toLowerCase();
  const label = formatStatus(status);
  const message = STATUS_MESSAGES[status] || `Your order status is now: ${label}.`;
  return sendOrderEmail(to, order, {
    subject: `Order #${order.orderId}: ${label}`,
    preheader: message,
    title: `Order ${label.toLowerCase()}`,
    message,
    closing: 'Questions about this order? Contact our support team.',
  });
};

// ─── Marketing (opt-out links and campaign throttling) ───────────────────────

/** Sent to an address typed into the subscribe box, before anything else is. */
export const sendSubscriptionConfirmEmail = (to, url) =>
  sendEmail({
    to,
    subject: `Confirm your ${BRAND_NAME} email updates`,
    preheader: 'One click to start receiving new arrivals and offers.',
    reason: `You are receiving this because this address was entered in the subscribe box on the ${BRAND_NAME} website.`,
    blocks: [
      heading('Confirm your subscription'),
      paragraph('Please confirm that you would like emails about new arrivals and offers.'),
      button('Confirm subscription', url, 'signal'),
      note('The link works for 30 days. If you did not ask for this, ignore this email and nothing more will be sent.'),
    ],
  });

function sendMarketingEmail(recipient, category, { subject, preheader, blocks }) {
  const unsubscribe = unsubscribeLinks(recipient._id, category);
  return sendEmail({
    to: recipient.email,
    subject,
    preheader,
    blocks,
    bulk: true,
    unsubscribeUrl: unsubscribe.oneClick,
    reason: `You are receiving this email because you subscribed to updates from ${BRAND_NAME}.`,
    links: [
      // Only people with an account have a preferences page.
      ...(recipient.hasAccount ? [{ label: 'Email preferences', url: siteLink('/account/settings') }] : []),
      { label: 'Unsubscribe', url: unsubscribe.page },
    ],
  });
}

/** `coupon` is a Coupon document. Its description is an internal note and is never included. */
export const sendPromotionEmail = (recipient, coupon) => {
  const value = Number(String(coupon.discountValue));
  const minimum = Number(String(coupon.minOrderValue ?? 0));
  const discount = coupon.discountType === 'percentage' ? `${value}% off` : `${formatPrice(value)} off`;
  const terms = [
    minimum > 0 ? `On orders of ${formatPrice(minimum)} or more.` : 'No minimum order.',
    `Valid until ${formatDateTime(coupon.validUntil)}.`,
  ].join('\n');

  return sendMarketingEmail(recipient, 'promotions', {
    subject: `${discount} your next ${BRAND_NAME} order`,
    preheader: `Use code ${coupon.code} at checkout.`,
    blocks: [
      heading('A discount for you'),
      paragraph(greeting(recipient.name)),
      paragraph('Here is an offer for your next order.'),
      couponCard({ code: coupon.code, headline: discount, terms }),
      button('Shop now', siteLink('/shop'), 'signal'),
    ],
  });
};

/** Email clients such as Outlook cannot show WebP, so ask Cloudinary for a JPEG. */
const emailImage = (url) => url?.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, '$1f_jpg,q_auto,w_1000,c_limit/');

/** `product` is a lean Product with `brand` and `category` populated. */
export const sendNewArrivalEmail = (recipient, product) => {
  const url = siteLink(`/products/${encodeURIComponent(product.slug)}`);
  const image = [...(product.images || [])].sort((a, b) => a.displayOrder - b.displayOrder)[0]?.url;
  const price = formatPrice(Number(String(product.salePrice ?? product.price)));

  return sendMarketingEmail(recipient, 'newArrivals', {
    subject: `New arrival: ${product.name}`,
    preheader: `${product.name} is now in stock.`,
    blocks: [
      heading('Just arrived'),
      paragraph(greeting(recipient.name)),
      paragraph('We have added something new to the store.'),
      productCard({
        name: product.name,
        caption: [product.brand?.name, product.category?.name].filter(Boolean).join(' · '),
        price,
        imageUrl: emailImage(image),
        url,
      }),
      button('View product', url, 'signal'),
    ],
  });
};

// ─── Account ─────────────────────────────────────────────────────────────────

export const sendVerificationEmail = (to, code) =>
  sendEmail({
    to,
    subject: `Your ${BRAND_NAME} verification code`,
    preheader: 'Use this code to verify your email. It expires in 5 minutes.',
    reason: ACCOUNT_REASON,
    blocks: [
      heading('Verify your email'),
      paragraph(`Thank you for joining ${BRAND_NAME}. Enter this code to finish setting up your account.`),
      codeBox(code),
      note('The code expires in 5 minutes. If you did not request it, you can ignore this email.'),
    ],
  });

export const sendPasswordResetEmail = (to, code) =>
  sendEmail({
    to,
    subject: `Your ${BRAND_NAME} password reset code`,
    preheader: 'Use this code to reset your password. It expires in 5 minutes.',
    reason: ACCOUNT_REASON,
    blocks: [
      heading('Reset your password'),
      paragraph('We received a request to reset your password. Enter this code to continue.'),
      codeBox(code),
      note('The code expires in 5 minutes. If you did not request a reset, ignore this email and your password stays the same.'),
    ],
  });

/** `url` is a one-time link: passwords are never sent by email. */
export const sendAdminInvitationEmail = (to, url, role, name) =>
  sendEmail({
    to,
    subject: `Set your ${BRAND_NAME} admin password`,
    preheader: 'Choose a password for your administrator account.',
    reason: `You are receiving this email because you have an administrator account at ${BRAND_NAME}.`,
    blocks: [
      heading('Set your password'),
      paragraph(greeting(name)),
      paragraph('Your administrator account has the role ', strong(role), '. Choose a password to sign in.'),
      button('Choose password', url),
      note('This link works once and expires in 24 hours. If you did not expect it, you can ignore this email.'),
    ],
  });

export const sendContactReplyEmail = (to, name, subject, originalMessage, replyMessage) =>
  sendEmail({
    to,
    fromName: `${BRAND_NAME} Support`,
    subject: `Re: ${subject}`,
    preheader: 'Our team has replied to your message.',
    reason: `You are receiving this email because you contacted ${BRAND_NAME}.`,
    blocks: [
      heading('Reply to your message'),
      paragraph(greeting(name)),
      paragraph(String(replyMessage)),
      quote('You wrote:', String(originalMessage)),
    ],
  });
