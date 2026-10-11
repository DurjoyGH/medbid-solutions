import { getZones, sendPathaoError } from '@/lib/services/pathaoService';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const cityId = Number(req.query.city_id);
  if (!Number.isInteger(cityId) || cityId <= 0) return res.status(400).json({ error: 'city_id is required.' });
  try {
    const zones = await getZones(cityId);
    if (zones.length) res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json(zones);
  } catch (err) {
    return sendPathaoError(res, err, 'zones');
  }
}