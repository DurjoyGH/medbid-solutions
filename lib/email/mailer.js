// lib/email/mailer.js — SMTP transport and the single function that sends mail.
import path from 'path';
import nodemailer from 'nodemailer';
import { getSettings } from '@/lib/settings/server';
import { BRAND_NAME, FROM_ADDRESS, REPLY_TO } from './config';
import { LOGO_CID, renderEmail } from './template';

function createTransport(options = {}) {
  // Gmail by default; set SMTP_HOST to use another provider without code changes.
  const server = process.env.SMTP_HOST
    ? {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
      }
    : { service: 'gmail' };

  const auth = process.env.EMAIL_PASSWORD ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD } : undefined;

  return nodemailer.createTransport({ ...server, auth, ...options });
}

// Separate transports: a long campaign must never delay a verification code.
// The campaign pool is throttled because bursts get an account flagged.
const transports = (globalThis.mailTransports ||= {});
const transactional = () => (transports.transactional ||= createTransport());
const campaign = () => (transports.campaign ||= createTransport({ pool: true, maxConnections: 2, rateDelta: 1000, rateLimit: 3 }));

/** Name and contact details from Settings; a database problem must not stop mail. */
async function storeIdentity() {
  try {
    return (await getSettings()).general;
  } catch (err) {
    console.error('Store settings unavailable for email:', err.message);
    return {};
  }
}

const SINGLE_ADDRESS = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;
const oneLine = (value) => String(value).replace(/[\r\n]+/g, ' ').trim();

/**
 * @param {object}   message
 * @param {string}   message.to
 * @param {string}   message.subject
 * @param {string}   message.preheader
 * @param {object[]} message.blocks
 * @param {string}   message.reason          Footer line explaining why this was sent.
 * @param {{label: string, url: string}[]} [message.links]
 * @param {string}   [message.fromName]
 * @param {boolean}  [message.bulk]          Send through the throttled campaign pool.
 * @param {string}   [message.unsubscribeUrl] One-click unsubscribe endpoint (RFC 8058).
 */
export async function sendEmail({ to, subject, preheader, blocks, reason, links, fromName, bulk = false, unsubscribeUrl }) {
  const address = String(to || '').trim();
  // Refuse lists such as "a@x.com, b@y.com" smuggled in through a form field.
  if (!SINGLE_ADDRESS.test(address)) throw new Error('Invalid recipient address.');

  const title = oneLine(subject);
  const store = await storeIdentity();
  const { html, text } = renderEmail({ subject: title, preheader, blocks, reason, links, store });

  const headers = {};
  // Mail providers only honour one-click unsubscribe over HTTPS.
  if (unsubscribeUrl?.startsWith('https://')) headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';

  return (bulk ? campaign() : transactional()).sendMail({
    from: { name: oneLine(fromName || store.storeName || BRAND_NAME), address: FROM_ADDRESS },
    to: { name: '', address },
    replyTo: process.env.EMAIL_REPLY_TO || store.supportEmail || REPLY_TO,
    subject: title,
    html,
    text,
    headers,
    list: unsubscribeUrl ? { unsubscribe: unsubscribeUrl } : undefined,
    // Embedded rather than hot-linked, so the logo shows even with remote images blocked.
    attachments: [{ filename: 'logo.png', path: path.join(process.cwd(), 'public', 'email', 'logo.png'), cid: LOGO_CID }],
  });
}
