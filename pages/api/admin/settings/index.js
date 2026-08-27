import dbConnect from "@/lib/dbConnect";
import Settings from "@/models/Settings";

export default async function handler(req, res) {
  await dbConnect();
  
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

  if (req.method === "GET") {
    try {
      let settings = await Settings.findOne({});
      if (!settings) {
        settings = await Settings.create({});
      }
      return res.status(200).json(settings);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "PUT") {
    try {
      let settings = await Settings.findOne({});
      if (!settings) {
        settings = await Settings.create(req.body);
      } else {
        settings.set(req.body);
        await settings.save();
      }
      return res.status(200).json(settings);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "PUT"]);
  return res.status(405).end();
}
