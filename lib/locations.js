// lib/locations.js — server-side lookup in data/locations.
import districts from '@/data/locations/districts.json';
import zones from '@/data/locations/zones.json';
import areas from '@/data/locations/areas.json';

/**
 * The names that belong to these ids, or null when the district and zone do not
 * go together. Charges follow the ids, so the saved names must come from them.
 */
export function findPlace({ cityId, zoneId, areaId } = {}) {
  const district = districts.find((row) => row[0] === String(cityId));
  const zone = zones.find((row) => row[0] === String(zoneId) && row[1] === district?.[0]);
  if (!district || !zone) return null;
  const area = areaId ? areas.find((row) => row[0] === String(areaId) && row[1] === zone[0]) : null;
  return { city: district[1], zone: zone[2], area: area?.[2] || '', cityId: district[0], zoneId: zone[0], areaId: area?.[0] || null };
}
