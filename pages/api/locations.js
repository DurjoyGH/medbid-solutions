// pages/api/locations.js — public list of places for the address forms.
//   /api/locations             districts
//   /api/locations?district=47 zones (upazilas and city thanas) of a district
//   /api/locations?zone=1      areas (unions) of a zone; city thanas have none
import districts from '@/data/locations/districts.json';
import zones from '@/data/locations/zones.json';
import areas from '@/data/locations/areas.json';

const toPlace = (id, name, bnName) => ({ id, name, bn_name: bnName });
const childrenOf = (rows, parentId) => rows.filter((row) => row[1] === parentId).map(([id, , name, bnName]) => toPlace(id, name, bnName));

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { district, zone } = req.query;
  let data;
  if (district !== undefined) data = childrenOf(zones, district);
  else if (zone !== undefined) data = childrenOf(areas, zone);
  else data = districts.map(([id, name, bnName]) => toPlace(id, name, bnName));

  // The lists only change with a new version of the site.
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).json({ data });
}
