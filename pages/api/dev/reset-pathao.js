// pages/api/dev/reset-pathao.js
// Clears the cached Pathao token + cached city/zone/area lists.
// Run it once after switching PATHAO_BASE_URL (sandbox <-> production), because
// location IDs and tokens cached from one environment must not be reused in the other.
//
//   curl -X POST http://localhost:3000/api/dev/reset-pathao -H "Authorization: Bearer $CRON_SECRET"
//
// Replaces pages/api/dev/clear-pathao-token.js (which had no auth at all - delete that file).

import dbConnect from '@/lib/dbConnect';
import PathaoToken from '@/models/PathaoToken';
import { PathaoCity, PathaoZone, PathaoArea } from '@/models/PathaoLocation';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await dbConnect();
  const [tokens, cities, zones, areas] = await Promise.all([
    PathaoToken.deleteMany({}),
    PathaoCity.deleteMany({}),
    PathaoZone.deleteMany({}),
    PathaoArea.deleteMany({}),
  ]);

  return res.status(200).json({
    cleared: true,
    tokens: tokens.deletedCount,
    cities: cities.deletedCount,
    zones: zones.deletedCount,
    areas: areas.deletedCount,
  });
}