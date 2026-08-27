import dbConnect from "@/lib/dbConnect";
import Coupon from "@/models/Coupon";
import User from "@/models/User";
import { sendPromotionEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      const coupons = await Coupon.find({}).sort({ createdAt: -1 });
      return res.status(200).json(coupons);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const body = req.body;
      if (!body.code || !body.value) {
        return res.status(400).json({ error: "Code and value are required." });
      }
      
      const exists = await Coupon.findOne({ code: body.code });
      if (exists) {
        return res.status(409).json({ error: "Coupon code already exists." });
      }

      const coupon = await Coupon.create(body);

      try {
        const subscribedUsers = await User.find({ "notifications.promotions": true }).select("email");
        if (subscribedUsers.length > 0) {
          await Promise.all(
            subscribedUsers.map(user => sendPromotionEmail(user.email, coupon).catch(() => {}))
          );
        }
      } catch (emailError) {
        console.error("Failed to process promotional emails", emailError);
      }

      return res.status(201).json(coupon);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end();
}
