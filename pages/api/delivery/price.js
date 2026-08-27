// pages/api/delivery/price.js
import { pathaoFetch } from "@/lib/pathao";
import dbConnect from "@/lib/mongodb";
import Settings from "@/models/Settings";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { recipient_city, recipient_zone, item_weight } = req.body;
  try {
    const data = await pathaoFetch("/aladdin/api/v1/merchant/price-plan", {
      method: "POST",
      body: JSON.stringify({
        store_id: Number(process.env.PATHAO_STORE_ID),
        item_type: 2,
        delivery_type: 48,
        item_weight: item_weight || 0.5,
        recipient_city: Number(recipient_city),
        recipient_zone: Number(recipient_zone),
      }),
    });
    let price = data.data.price;
    await dbConnect();
    const settings = await Settings.findOne({});
    
    if (settings && settings.shipping) {
      if (price === 60) {
        price += (settings.shipping.insideDhakaCityCost || 0);
      } else if (price === 80) {
        price += (settings.shipping.outsideDhakaCityCost || 0);
      } else if (price === 110) {
        price += (settings.shipping.outsideDhakaDivisionCost || 0);
      }
    }

    data.data.price = price;
    res.status(200).json(data.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}