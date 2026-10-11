import { getCities, sendPathaoError } from '@/lib/services/pathaoService';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const cities = await getCities(); // throws on failure; never an empty 200
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json(cities);
  } catch (err) {
    return sendPathaoError(res, err, 'cities');
  }
}