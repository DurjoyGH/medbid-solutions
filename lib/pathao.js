// lib/pathao.js
// Single Pathao Merchant API client: token cache, retries, clear errors.
// Every Pathao call in the app (checkout lookups, price, parcel, cron) goes through pathaoFetch().

import dbConnect from "@/lib/dbConnect";
import PathaoToken from "@/models/PathaoToken";

const TOKEN_EXPIRY_BUFFER_MS = 180_000; // refresh 3 min before real expiry
const FETCH_TIMEOUT_MS = 10_000;
const MAX_RETRIES = 2;
const DEBUG = process.env.PATHAO_DEBUG === "1";

export class PathaoError extends Error {
  constructor(message, { status, body, path } = {}) {
    super(message);
    this.name = "PathaoError";
    this.status = status;
    this.body = body;
    this.path = path;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Read lazily (not at import time) so a missing env var gives a clear error
// on the request instead of crashing the module / the build.
export function getBaseUrl() {
  const raw = (process.env.PATHAO_BASE_URL || "").trim();
  if (!raw) throw new PathaoError("PATHAO_BASE_URL is not set");
  return raw.replace(/\/+$/, ""); // a trailing slash makes "//aladdin/..." -> 404
}

function assertCredentials() {
  const required = ["PATHAO_CLIENT_ID", "PATHAO_CLIENT_SECRET", "PATHAO_USERNAME", "PATHAO_PASSWORD"];
  const missing = required.filter((k) => !(process.env[k] || "").trim());
  if (missing.length) throw new PathaoError(`Missing Pathao env vars: ${missing.join(", ")}`);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (e) {
    if (e.name === "AbortError") throw new PathaoError(`Pathao request timed out: ${url}`);
    throw new PathaoError(`Could not reach Pathao (${e.cause?.code || e.message}): ${url}`);
  } finally {
    clearTimeout(timer);
  }
}

async function readJson(res) {
  const text = await res.text();
  try {
    return { json: JSON.parse(text), text };
  } catch {
    return { json: null, text };
  }
}

// ---------- token ----------

let tokenPromise = null; // dedupe concurrent refreshes in one server instance

async function fetchNewToken() {
  if (tokenPromise) return tokenPromise;

  tokenPromise = (async () => {
    assertCredentials();
    const baseUrl = getBaseUrl();
    const res = await fetchWithTimeout(`${baseUrl}/aladdin/api/v1/issue-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        client_id: process.env.PATHAO_CLIENT_ID.trim(),
        client_secret: process.env.PATHAO_CLIENT_SECRET.trim(),
        username: process.env.PATHAO_USERNAME.trim(),
        password: process.env.PATHAO_PASSWORD,
        grant_type: "password",
      }),
    });

    const { json, text } = await readJson(res);
    if (!res.ok || !json?.access_token) {
      const reason = json?.message || json?.error_description || json?.error || text.slice(0, 200);
      throw new PathaoError(`Pathao auth failed (HTTP ${res.status}) at ${baseUrl}: ${reason}`, {
        status: res.status,
        body: json,
        path: "/aladdin/api/v1/issue-token",
      });
    }

    await dbConnect();
    // Tokens are stored PER base URL, so switching sandbox <-> production
    // never reuses a token that belongs to the other environment.
    await PathaoToken.findOneAndUpdate(
      { base_url: baseUrl },
      {
        base_url: baseUrl,
        access_token: json.access_token,
        refresh_token: json.refresh_token || "",
        expires_at: Date.now() + Number(json.expires_in || 3600) * 1000,
      },
      { upsert: true, new: true }
    );
    return json.access_token;
  })();

  try {
    return await tokenPromise;
  } finally {
    tokenPromise = null;
  }
}

export async function getPathaoToken() {
  const baseUrl = getBaseUrl();
  await dbConnect();
  const stored = await PathaoToken.findOne({ base_url: baseUrl }).lean();
  if (stored && stored.expires_at > Date.now() + TOKEN_EXPIRY_BUFFER_MS) return stored.access_token;
  return fetchNewToken();
}

// ---------- requests ----------

export async function pathaoFetch(path, options = {}) {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${path}`;
  const method = (options.method || "GET").toUpperCase();
  // Only retry 5xx where repeating the call is harmless (never when creating orders).
  const safeToRepeat5xx = method === "GET" || path.includes("/merchant/price-plan");

  let token = await getPathaoToken();
  let reauthed = false;

  for (let attempt = 0; ; attempt++) {
    const res = await fetchWithTimeout(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    if (res.status === 401 && !reauthed) {
      reauthed = true;
      token = await fetchNewToken();
      continue;
    }

    const rateLimited = res.status === 429;
    if ((rateLimited || (res.status >= 500 && safeToRepeat5xx)) && attempt < MAX_RETRIES) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const wait = retryAfter > 0 ? Math.min(retryAfter * 1000, 10_000) : (rateLimited ? 2000 : 500) * (attempt + 1);
      await sleep(wait);
      continue;
    }

    const { json, text } = await readJson(res);
    if (DEBUG) console.log(`[pathao] ${method} ${path} -> ${res.status}`, text.slice(0, 300));

    if (!json) {
      throw new PathaoError(
        `Pathao returned non-JSON (HTTP ${res.status}) for ${path}: "${text.slice(0, 120)}"`,
        { status: res.status, path }
      );
    }
    if (!res.ok) {
      const detail = json.errors ? ` — ${JSON.stringify(json.errors)}` : "";
      throw new PathaoError(`${json.message || `Pathao error ${res.status}`}${detail}`, {
        status: res.status,
        body: json,
        path,
      });
    }
    return json;
  }
}

// Pathao wraps lists as { data: { data: [...] } }
export function extractList(json) {
  const list = json?.data?.data ?? json?.data;
  return Array.isArray(list) ? list : [];
}

// ---------- locations ----------

// Current docs/SDKs use /city-list; older integrations used /countries/1/city-list.
// Try the current one first and only fall back on a 404.
const CITY_LIST_PATHS = ["/aladdin/api/v1/city-list", "/aladdin/api/v1/countries/1/city-list"];
let workingCityPath = null;

export async function fetchPathaoCities() {
  let lastErr;
  for (const p of workingCityPath ? [workingCityPath] : CITY_LIST_PATHS) {
    try {
      const list = extractList(await pathaoFetch(p));
      workingCityPath = p;
      return list;
    } catch (e) {
      lastErr = e;
      if (e.status !== 404) throw e;
    }
  }
  throw lastErr;
}

export const fetchPathaoZones = async (cityId) =>
  extractList(await pathaoFetch(`/aladdin/api/v1/cities/${cityId}/zone-list`));

export const fetchPathaoAreas = async (zoneId) =>
  extractList(await pathaoFetch(`/aladdin/api/v1/zones/${zoneId}/area-list`));