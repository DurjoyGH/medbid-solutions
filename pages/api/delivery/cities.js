import { getCities } from '@/lib/services/pathaoService';
export default async function handler(req, res) {
  try { res.status(200).json(await getCities()); }
  catch (err) { console.error(err); res.status(500).json({ error: 'Failed to load cities.' }); }
}