import { getAreas, sendPathaoError } from '@/lib/services/pathaoService';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const zoneId = Number(req.query.zone_id);
  if (!Number.isInteger(zoneId) || zoneId <= 0) return res.status(400).json({ error: 'zone_id is required.' });
  try {
    const areas = await getAreas(zoneId); // [] is valid: some zones have no areas
    return res.status(200).json(areas);
  } catch (err) {
    return sendPathaoError(res, err, 'areas');
  }
}