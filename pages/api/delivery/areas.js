// pages/api/delivery/areas.js
import dbConnect from "@/lib/dbConnect";
import { PathaoArea } from "@/models/PathaoLocation";
import { pathaoFetch } from "@/lib/pathao";

export default async function handler(req, res) {
  const { zone_id } = req.query;
  if (!zone_id) return res.status(400).json({ error: "zone_id required" });

  try {
    await dbConnect();
    const cached = await PathaoArea.find({ zone_id: Number(zone_id) }).lean();
    if (cached.length > 0) {
      return res.status(200).json(cached.map(a => ({ area_id: a.area_id, area_name: a.area_name })));
    }
    const data = await pathaoFetch(`/aladdin/api/v1/zones/${zone_id}/area-list`);
    res.status(200).json(data.data.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}