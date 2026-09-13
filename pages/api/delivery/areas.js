import { getAreas } from '@/lib/services/pathaoService';
export default async function handler(req, res) {
  const { zone_id } = req.query;
  if (!zone_id) return res.status(400).json({ error: 'zone_id is required.' });
  try { res.status(200).json(await getAreas(zone_id)); }
  catch (err) { console.error(err); res.status(500).json({ error: 'Failed to load areas.' }); }
}