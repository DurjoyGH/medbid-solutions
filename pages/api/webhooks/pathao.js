// pages/api/webhooks/pathao.js
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export const config = { api: { bodyParser: true } };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { event } = req.body || {};

  // 1. Handle Pathao's webhook verification handshake
  if (event === "webhook_integration") {
    res.setHeader(
      "X-Pathao-Merchant-Webhook-Integration-Secret",
      process.env.PATHAO_WEBHOOK_SECRET
    );
    return res.status(202).end();
  }

  // 2. Handle real delivery status events — verify incoming secret header
  const secret = req.headers["x-pathao-merchant-webhook-integration-secret"];
  if (!process.env.PATHAO_WEBHOOK_SECRET || secret !== process.env.PATHAO_WEBHOOK_SECRET) {
    return res.status(401).json({ error: "Invalid webhook secret" });
  }

  await dbConnect();
  const { merchant_order_id, order_status } = req.body;

  await Order.findOneAndUpdate(
    { orderId: merchant_order_id },
    { "pathao.order_status": order_status }
  );

  // Pathao expects 202 Accepted for webhook deliveries too
  return res.status(202).json({ received: true });
}