// pages/api/delivery/zones.js
import dbConnect from "@/lib/dbConnect";
import { PathaoZone } from "@/models/PathaoLocation";
import { pathaoFetch } from "@/lib/pathao";

export default async function handler(req, res) {
  const { city_id } = req.query;
  if (!city_id) return res.status(400).json({ error: "city_id required" });

  try {
    await dbConnect();
    const cached = await PathaoZone.find({ city_id: Number(city_id) }).lean();
    if (cached.length > 0) {
      return res.status(200).json(cached.map(z => ({ zone_id: z.zone_id, zone_name: z.zone_name })));
    }
    const data = await pathaoFetch(`/aladdin/api/v1/cities/${city_id}/zone-list`);
    res.status(200).json(data.data.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}