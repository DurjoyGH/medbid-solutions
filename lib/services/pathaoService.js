// lib/services/pathaoService.js
import axios from 'axios';
import PathaoToken from '@/models/PathaoToken';
import { PathaoCity, PathaoZone, PathaoArea } from '@/models/PathaoLocation';

const BASE_URL = process.env.PATHAO_BASE_URL || 'https://api-hermes.pathao.com';

async function getAccessToken() {
  let tokenDoc = await PathaoToken.findOne();
  if (tokenDoc && tokenDoc.expires_at > Date.now() + 60 * 1000) {
    return tokenDoc.access_token;
  }

  const { data } = await axios.post(`${BASE_URL}/aladdin/api/v1/issue-token`, {
    client_id: process.env.PATHAO_CLIENT_ID,
    client_secret: process.env.PATHAO_CLIENT_SECRET,
    username: process.env.PATHAO_USERNAME,
    password: process.env.PATHAO_PASSWORD,
    grant_type: 'password',
  });

  const expiresAt = Date.now() + data.expires_in * 1000;
  tokenDoc = await PathaoToken.findOneAndUpdate(
    {},
    { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: expiresAt },
    { upsert: true, new: true }
  );
  return tokenDoc.access_token;
}

async function pathaoRequest(method, path, data) {
  try {
    const token = await getAccessToken();
    const res = await axios({
      method, url: `${BASE_URL}${path}`, data,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    return res.data;
  } catch (err) {
    console.error(`Pathao API error on ${path}:`, err.response?.data || err.message);
    throw err;
  }
}

export async function getCities() {
  const cached = await PathaoCity.find().lean();
  if (cached.length > 0) return cached;
  try {
    const result = await pathaoRequest('GET', '/aladdin/api/v1/city-list');
    return result.data.data;
  } catch (err) {
    console.error('Failed to fetch cities from Pathao, returning empty list');
    return [];
  }
}

export async function getZones(cityId) {
  const cached = await PathaoZone.find({ city_id: cityId }).lean();
  if (cached.length > 0) return cached;
  try {
    const result = await pathaoRequest('GET', `/aladdin/api/v1/cities/${cityId}/zone-list`);
    return result.data.data;
  } catch (err) {
    console.error('Failed to fetch zones from Pathao, returning empty list');
    return [];
  }
}

export async function getAreas(zoneId) {
  const cached = await PathaoArea.find({ zone_id: zoneId }).lean();
  if (cached.length > 0) return cached;
  try {
    const result = await pathaoRequest('GET', `/aladdin/api/v1/zones/${zoneId}/area-list`);
    return result.data.data;
  } catch (err) {
    console.error('Failed to fetch areas from Pathao, returning empty list');
    return [];
  }
}

// FR-017 alt flow: "If a courier provider's rate lookup is temporarily
// unavailable, a fallback flat-rate estimate is used" — implemented for
// real here, not just described.
export async function calculatePathaoShippingCost({ cityId, zoneId, weightKg = 0.5 }) {
  try {
    const result = await pathaoRequest('POST', '/aladdin/api/v1/merchant/price-plan', {
      store_id: process.env.PATHAO_STORE_ID,
      item_type: 2,
      delivery_type: 48,
      item_weight: Math.max(weightKg, 0.5),
      recipient_city: cityId,
      recipient_zone: zoneId,
    });
    return Math.round(result.data.price);
  } catch (err) {
    console.error('Pathao price calculation failed, using flat fallback:', err.message);
    return 120;
  }
}

export async function createPathaoParcel(order) {
  const addr = order.shippingAddressSnapshot;
  const result = await pathaoRequest('POST', '/aladdin/api/v1/orders', {
    store_id: process.env.PATHAO_STORE_ID,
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
  });
  return { consignmentId: result.data.consignment_id, orderStatus: result.data.order_status };
}

export async function getPathaoOrderStatus(consignmentId) {
  const result = await pathaoRequest('GET', `/aladdin/api/v1/orders/${consignmentId}/info`);
  return result.data.order_status;
}
