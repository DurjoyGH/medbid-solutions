// pages/api/delivery/cities.js
import dbConnect from "@/lib/dbConnect";
import { PathaoCity } from "@/models/PathaoLocation";
import { pathaoFetch } from "@/lib/pathao";

export default async function handler(req, res) {
  try {
    await dbConnect();
    const cached = await PathaoCity.find({}).lean();
    if (cached.length > 0) {
      return res.status(200).json(cached.map(c => ({ city_id: c.city_id, city_name: c.city_name })));
    }
    // fallback: cache empty (first run before cron has ever fired)
    const data = await pathaoFetch("/aladdin/api/v1/countries/1/city-list");
    res.status(200).json(data.data.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}