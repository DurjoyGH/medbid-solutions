// pages/api/cron/sync-pathao-locations.js
import dbConnect from "@/lib/dbConnect";
import { pathaoFetch, fetchPathaoCities } from "@/lib/pathao";
import { PathaoCity, PathaoZone, PathaoArea } from "@/models/PathaoLocation";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pathaoFetchWithRetry(path, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await pathaoFetch(path);
    } catch (e) {
      const isRateLimit = e.message?.includes("Too Many Requests");
      if (isRateLimit && attempt < maxRetries) {
        const backoff = 2000 * (attempt + 1); // 2s, 4s, 6s
        console.log(`Rate limited on ${path}, waiting ${backoff}ms before retry ${attempt + 1}`);
        await sleep(backoff);
        continue;
      }
      throw e;
    }
  }
}

export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    await dbConnect();

    const cities = await fetchPathaoCities(); // tries /city-list, falls back to /countries/1/city-list

    let zoneCount = 0;
    let areaCount = 0;
    const errors = [];

    for (const city of cities) {
      await PathaoCity.findOneAndUpdate(
        { city_id: city.city_id },
        { city_id: city.city_id, city_name: city.city_name },
        { upsert: true }
      );
      await sleep(300); // throttle between calls

      let zones = [];
      try {
        const zonesRes = await pathaoFetchWithRetry(`/aladdin/api/v1/cities/${city.city_id}/zone-list`);
        zones = zonesRes.data.data;
      } catch (e) {
        errors.push(`City ${city.city_id} zones: ${e.message}`);
        continue; // skip this city, keep going with the rest
      }

      for (const zone of zones) {
        await PathaoZone.findOneAndUpdate(
          { zone_id: zone.zone_id },
          { zone_id: zone.zone_id, zone_name: zone.zone_name, city_id: city.city_id },
          { upsert: true }
        );
        zoneCount++;

        // Skip zones that already have areas synced — makes reruns fast
        // and lets us cheaply retry only the zones that previously failed
        const existingAreaCount = await PathaoArea.countDocuments({ zone_id: zone.zone_id });
        if (existingAreaCount > 0) {
          areaCount += existingAreaCount;
          continue; // no Pathao call at all for this zone
        }

        await sleep(300); // throttle between calls

        try {
          const areasRes = await pathaoFetchWithRetry(`/aladdin/api/v1/zones/${zone.zone_id}/area-list`);
          const areas = areasRes.data.data;

          for (const area of areas) {
            await PathaoArea.findOneAndUpdate(
              { area_id: area.area_id },
              { area_id: area.area_id, area_name: area.area_name, zone_id: zone.zone_id },
              { upsert: true }
            );
            areaCount++;
          }
        } catch (e) {
          errors.push(`Zone ${zone.zone_id} areas: ${e.message}`);
          // continue to next zone, don't abort the whole sync
        }
        await sleep(300);
      }
    }

    return res.status(200).json({
      success: true,
      cities: cities.length,
      zones: zoneCount,
      areas: areaCount,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (e) {
    console.error("Pathao location sync failed:", e);
    return res.status(500).json({ error: e.message });
  }
}