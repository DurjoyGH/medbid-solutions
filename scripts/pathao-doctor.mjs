// scripts/pathao-doctor.mjs
// Run:  node scripts/pathao-doctor.mjs
// Tests the exact Pathao calls the checkout depends on, with the SAME env vars the app uses,
// and tells you which step breaks and why. No database needed.

import { config } from 'dotenv';
import { existsSync } from 'node:fs';

// Next.js reads .env.local first, so do the same (dotenv never overrides, first file wins).
for (const f of ['.env.local', '.env']) if (existsSync(f)) config({ path: f, quiet: true });

const env = (k) => (process.env[k] || '').trim();
const rawBase = process.env.PATHAO_BASE_URL || '';
const BASE = rawBase.trim().replace(/\/+$/, '');
const SANDBOX_HOST = 'courier-api-sandbox.pathao.com';
const PROD_HOST = 'api-hermes.pathao.com';

let failed = 0;
const ok = (m) => console.log(`  \x1b[32m✔\x1b[0m ${m}`);
const bad = (m) => { failed++; console.log(`  \x1b[31m✘\x1b[0m ${m}`); };
const warn = (m) => console.log(`  \x1b[33m!\x1b[0m ${m}`);
const head = (m) => console.log(`\n\x1b[1m${m}\x1b[0m`);

async function call(path, { method = 'GET', body, token } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 15000);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      signal: ctl.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, json, text };
  } catch (e) {
    return { status: 0, json: null, text: e.cause?.code || e.message };
  } finally {
    clearTimeout(t);
  }
}
const list = (j) => (Array.isArray(j?.data?.data) ? j.data.data : Array.isArray(j?.data) ? j.data : []);

// ---------------------------------------------------------------- 1. env
head('1. Environment');
for (const k of ['PATHAO_BASE_URL', 'PATHAO_CLIENT_ID', 'PATHAO_CLIENT_SECRET', 'PATHAO_USERNAME', 'PATHAO_PASSWORD', 'PATHAO_STORE_ID']) {
  env(k) ? ok(`${k} is set`) : bad(`${k} is missing`);
}
if (!BASE) { console.log('\nCannot continue without PATHAO_BASE_URL.'); process.exit(1); }
console.log(`  base url: ${BASE}`);
if (/\/\s*$/.test(rawBase)) warn('PATHAO_BASE_URL has a trailing slash -> requests become "//aladdin/..." and return 404 (fix the env var; the new client also strips it).');
if (!BASE.startsWith('https://')) warn('PATHAO_BASE_URL should start with https://');
const host = BASE.replace(/^https?:\/\//, '');
if (host === SANDBOX_HOST) ok('Environment: SANDBOX');
else if (host === PROD_HOST) warn('Environment: PRODUCTION. For sandbox testing the base URL must be https://' + SANDBOX_HOST);
else warn(`Unrecognised host "${host}". Sandbox is ${SANDBOX_HOST}, production is ${PROD_HOST}.`);

// ---------------------------------------------------------------- 2. token
head('2. Access token  (POST /aladdin/api/v1/issue-token)');
const tok = await call('/aladdin/api/v1/issue-token', {
  method: 'POST',
  body: {
    client_id: env('PATHAO_CLIENT_ID'),
    client_secret: env('PATHAO_CLIENT_SECRET'),
    username: env('PATHAO_USERNAME'),
    password: process.env.PATHAO_PASSWORD || '',
    grant_type: 'password',
  },
});
const token = tok.json?.access_token;
if (token) ok(`token issued (expires_in ${tok.json.expires_in}s)`);
else {
  bad(`HTTP ${tok.status}: ${tok.json?.message || tok.json?.error_description || tok.json?.error || tok.text.slice(0, 150)}`);
  if (tok.status === 404) warn('404 on issue-token = wrong base URL (or trailing slash).');
  if ([400, 401, 422].includes(tok.status)) warn('Credentials rejected. Sandbox credentials only work on the sandbox URL, production ones only on production.');
  if (tok.status === 0) warn('Network error: DNS/firewall/hosting egress, or typo in the URL.');
  console.log('\nStopped: nothing else can work without a token.');
  process.exit(1);
}

// ---------------------------------------------------------------- 3. cities
head('3. Cities');
let cities = [];
for (const p of ['/aladdin/api/v1/city-list', '/aladdin/api/v1/countries/1/city-list']) {
  const r = await call(p, { token });
  const l = list(r.json);
  if (r.status === 200 && l.length) { ok(`GET ${p} -> ${l.length} cities`); if (!cities.length) cities = l; }
  else bad(`GET ${p} -> HTTP ${r.status} ${r.json?.message || r.text.slice(0, 80)}`);
}
if (!cities.length) { console.log('\nNo city endpoint worked, so the dropdown can never fill.'); process.exit(1); }

// ---------------------------------------------------------------- 4. zones / areas
head('4. Zones and areas');
const dhaka = cities.find((c) => /dhaka/i.test(c.city_name)) || cities[0];
const z = await call(`/aladdin/api/v1/cities/${dhaka.city_id}/zone-list`, { token });
const zones = list(z.json);
zones.length ? ok(`zone-list for ${dhaka.city_name} (${dhaka.city_id}) -> ${zones.length} zones`) : bad(`zone-list -> HTTP ${z.status} ${z.text.slice(0, 100)}`);
const zone = zones[0];
if (zone) {
  const a = await call(`/aladdin/api/v1/zones/${zone.zone_id}/area-list`, { token });
  a.status === 200 ? ok(`area-list for zone ${zone.zone_id} -> ${list(a.json).length} areas (0 is normal for some zones)`) : bad(`area-list -> HTTP ${a.status} ${a.text.slice(0, 100)}`);
}

// ---------------------------------------------------------------- 5. store + price
head('5. Store + shipping price');
const s = await call('/aladdin/api/v1/stores', { token });
const stores = list(s.json);
if (stores.length) {
  ok(`${stores.length} store(s): ${stores.slice(0, 5).map((x) => `${x.store_id} "${x.store_name}"`).join(', ')}`);
  const mine = stores.find((x) => String(x.store_id) === env('PATHAO_STORE_ID'));
  mine ? ok(`PATHAO_STORE_ID ${env('PATHAO_STORE_ID')} exists${mine.is_active ? '' : ' but is NOT active yet'}`)
       : bad(`PATHAO_STORE_ID=${env('PATHAO_STORE_ID')} is not one of this account's stores. Use one of the IDs above.`);
} else bad(`GET /stores -> HTTP ${s.status} ${s.text.slice(0, 100)}`);

if (zone) {
  const p = await call('/aladdin/api/v1/merchant/price-plan', {
    method: 'POST',
    token,
    body: { store_id: Number(env('PATHAO_STORE_ID')), item_type: 2, delivery_type: 48, item_weight: 0.5, recipient_city: dhaka.city_id, recipient_zone: zone.zone_id },
  });
  p.json?.data?.price != null
    ? ok(`price-plan -> ${p.json.data.price} BDT`)
    : bad(`price-plan -> HTTP ${p.status} ${p.json?.message || ''} ${p.json?.errors ? JSON.stringify(p.json.errors) : p.text.slice(0, 100)}  (checkout would silently fall back to the flat 120 fee)`);
}

console.log(failed ? `\n\x1b[31m${failed} check(s) failed.\x1b[0m Fix the first ✘ above, then re-run.\n` : '\n\x1b[32mAll Pathao checks passed.\x1b[0m If checkout still shows no cities, the problem is in the app (restart the server after editing env vars).\n');
process.exit(failed ? 1 : 0);