// pages/api/webhooks/pathao.js — delivery status updates from Pathao.
//
// Two different settings, on purpose:
//  PATHAO_WEBHOOK_INTEGRATION_SECRET  the value Pathao asks to get back when the
//    address is first added. Anyone can ask for it, so it proves nothing.
//  PATHAO_WEBHOOK_SECRET  your own secret, which Pathao sends with each update.
//    It is never sent out.
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';

const INTEGRATION_HEADER = 'X-Pathao-Merchant-Webhook-Integration-Secret';

function sameSecret(received, expected) {
  if (typeof received !== 'string' || !expected) return false;
  const hash = (value) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(received), hash(expected));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const body = req.body || {};
  const integrationSecret = process.env.PATHAO_WEBHOOK_INTEGRATION_SECRET;

  // 1. Handshake when the webhook address is added in Pathao
  if (body.event === 'webhook_integration') {
    if (!integrationSecret) return res.status(503).json({ error: 'Webhook is not set up.' });
    res.setHeader(INTEGRATION_HEADER, integrationSecret);
    return res.status(202).end();
  }

  // 2. Status updates
  if (!sameSecret(req.headers['x-pathao-signature'], process.env.PATHAO_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Invalid webhook secret' });
  }

  const { merchant_order_id: orderId, consignment_id: consignmentId, order_status: orderStatus, event } = body;
  const status = orderStatus || event;
  if (typeof status === 'string' && (typeof orderId === 'string' || typeof consignmentId === 'string')) {
    await dbConnect();
    const match = typeof orderId === 'string' ? { orderId } : { 'pathao.consignmentId': consignmentId };
    await Order.updateOne(match, { 'pathao.orderStatus': status });
  }

  if (integrationSecret) res.setHeader(INTEGRATION_HEADER, integrationSecret);
  return res.status(202).json({ received: true });
}
