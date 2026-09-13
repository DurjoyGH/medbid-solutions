import { getZones } from '@/lib/services/pathaoService';
export default async function handler(req, res) {
  const { city_id } = req.query;
  if (!city_id) return res.status(400).json({ error: 'city_id is required.' });
  try { res.status(200).json(await getZones(city_id)); }
  catch (err) { console.error(err); res.status(500).json({ error: 'Failed to load zones.' }); }
}