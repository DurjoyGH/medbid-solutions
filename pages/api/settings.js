import dbConnect from "@/lib/dbConnect";
import Settings from "@/models/Settings";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      let settings = await Settings.findOne({});
      if (!settings) {
        settings = await Settings.create({});
      }
      return res.status(200).json({
        ...(settings.general || {}),
        ...(settings.taxCurrency || {}),
        ...(settings.ordersShipping || {}),
        ...(settings.maintenance || {}),
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET"]);
  return res.status(405).end();
}
