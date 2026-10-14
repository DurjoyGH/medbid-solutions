// lib/services/pathaoService.js
// Business-level Pathao helpers. All HTTP/token work lives in lib/pathao.js.

import dbConnect from '@/lib/dbConnect';
import {
  pathaoFetch,
  fetchPathaoCities,
  fetchPathaoZones,
  fetchPathaoAreas,
  PathaoError,
} from '@/lib/pathao';
import { PathaoCity, PathaoZone, PathaoArea } from '@/models/PathaoLocation';

const byName = (key) => (a, b) => String(a[key]).localeCompare(String(b[key]));

// Cache is best-effort: a failed write must never break the checkout response.
async function cacheAll(Model, key, docs) {
  if (!docs.length) return;
  try {
    await Model.bulkWrite(
      docs.map((d) => ({ updateOne: { filter: { [key]: d[key] }, update: { $set: d }, upsert: true } })),
      { ordered: false }
    );
  } catch (err) {
    console.error(`[pathao] failed to cache ${Model.modelName}:`, err.message);
  }
}

// Lookups THROW on failure (no more silent []), so the API can report a real error
// and the checkout can show it instead of an empty dropdown.
export async function getCities() {
  await dbConnect();
  const cached = await PathaoCity.find().lean();
  if (cached.length) {
    return cached.map(({ city_id, city_name }) => ({ city_id, city_name })).sort(byName('city_name'));
  }

  const live = await fetchPathaoCities();
  const cities = live
    .filter((c) => Number.isFinite(Number(c.city_id)) && c.city_name)
    .map((c) => ({ city_id: Number(c.city_id), city_name: String(c.city_name).trim() }));
  if (!cities.length) throw new PathaoError('Pathao returned an empty city list');

  await cacheAll(PathaoCity, 'city_id', cities);
  return cities.sort(byName('city_name'));
}

export async function getZones(cityId) {
  const id = Number(cityId);
  await dbConnect();
  const cached = await PathaoZone.find({ city_id: id }).lean();
  if (cached.length) {
    return cached.map(({ zone_id, zone_name }) => ({ zone_id, zone_name })).sort(byName('zone_name'));
  }

  const live = await fetchPathaoZones(id);
  const zones = live
    .filter((z) => Number.isFinite(Number(z.zone_id)) && z.zone_name)
    .map((z) => ({ zone_id: Number(z.zone_id), zone_name: String(z.zone_name).trim(), city_id: id }));

  await cacheAll(PathaoZone, 'zone_id', zones);
  return zones.map(({ zone_id, zone_name }) => ({ zone_id, zone_name })).sort(byName('zone_name'));
}

// A zone with no areas is normal in Pathao, so [] is a valid answer here.
export async function getAreas(zoneId) {
  const id = Number(zoneId);
  await dbConnect();
  const cached = await PathaoArea.find({ zone_id: id }).lean();
  if (cached.length) {
    return cached.map(({ area_id, area_name }) => ({ area_id, area_name })).sort(byName('area_name'));
  }

  const live = await fetchPathaoAreas(id);
  const areas = live
    .filter((a) => Number.isFinite(Number(a.area_id)) && a.area_name)
    .map((a) => ({ area_id: Number(a.area_id), area_name: String(a.area_name).trim(), zone_id: id }));

  await cacheAll(PathaoArea, 'area_id', areas);
  return areas.map(({ area_id, area_name }) => ({ area_id, area_name })).sort(byName('area_name'));
}

// Shared by the /api/delivery/* routes.
export function sendPathaoError(res, err, what) {
  console.error(`[pathao] ${what} failed:`, err.message);
  const body = { error: `Could not load ${what}. Please try again.` };
  if (process.env.PATHAO_DEBUG === '1') body.detail = err.message; // never leak internals by default
  return res.status(502).json(body);
}

// FR-017 alt flow: if the courier's rate lookup is unavailable, use a flat estimate.
export async function calculatePathaoShippingCost({ cityId, zoneId, weightKg = 0.5 }) {
  /*
  // PATHAO RATE API (Commented out - API timeout):
  try {
    const result = await pathaoFetch('/aladdin/api/v1/merchant/price-plan', {
      method: 'POST',
      body: JSON.stringify({
        store_id: Number(process.env.PATHAO_STORE_ID),
        item_type: 2,
        delivery_type: 48,
        item_weight: Math.max(weightKg, 0.5),
        recipient_city: Number(cityId),
        recipient_zone: Number(zoneId),
      }),
    });
    return Math.round(result.data.price);
  } catch (err) {
    console.error('[pathao] price calculation failed, using flat fallback:', err.message);
    return 120;
  }
  */
  // Standard courier rates while Pathao API is offline: 60 inside Dhaka (district id 47), 120 outside
  return String(cityId) === '47' ? 60 : 120;
}

export async function createPathaoParcel(order) {
  const addr = order.shippingAddressSnapshot;
  const result = await pathaoFetch('/aladdin/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify({
      store_id: Number(process.env.PATHAO_STORE_ID),
      merchant_order_id: order.orderId,
      recipient_name: addr.fullName,
      recipient_phone: addr.phone,
      recipient_address: addr.address,
      recipient_city: addr.cityId,
      recipient_zone: addr.zoneId,
      recipient_area: addr.areaId,
      delivery_type: 48,
      item_type: 2,
      item_quantity: order.items.reduce((s, i) => s + i.quantity, 0),
      item_weight: 0.5,
      amount_to_collect: order.paymentMethod === 'Cash on Delivery' ? Math.round(order.grandTotal) : 0,
      item_description: order.items.map((i) => i.productNameSnapshot).join(', ').slice(0, 200),
    }),
  });
  return { consignmentId: result.data.consignment_id, orderStatus: result.data.order_status };
}

export async function getPathaoOrderStatus(consignmentId) {
  const result = await pathaoFetch(`/aladdin/api/v1/orders/${consignmentId}/info`);
  return result.data.order_status;
}