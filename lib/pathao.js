// lib/pathao.js

import dbConnect from "@/lib/dbConnect";
import PathaoToken from "@/models/PathaoToken";

if (!process.env.PATHAO_BASE_URL) {
  throw new Error("PATHAO_BASE_URL env var is missing");
}
const BASE_URL = process.env.PATHAO_BASE_URL.replace(/\/+$/, ""); // strip any trailing slash

const TOKEN_EXPIRY_BUFFER_MS = 180_000; // refresh 3 min before actual expiry
const FETCH_TIMEOUT_MS = 8000;

async function fetchWithTimeout(url, options = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (e) {
    if (e.name === "AbortError") {
      throw new Error("Pathao API request timed out");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// Dedupe concurrent token refresh calls within the same warm lambda instance
let tokenPromise = null;

async function fetchNewToken() {
  if (tokenPromise) return tokenPromise;

  tokenPromise = (async () => {
    const res = await fetchWithTimeout(`${BASE_URL}/aladdin/api/v1/issue-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.PATHAO_CLIENT_ID,
        client_secret: process.env.PATHAO_CLIENT_SECRET,
        username: process.env.PATHAO_USERNAME,
        password: process.env.PATHAO_PASSWORD,
        grant_type: "password",
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Pathao auth failed");

    await dbConnect();
    await PathaoToken.findOneAndUpdate(
      {},
      {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Date.now() + data.expires_in * 1000,
      },
      { upsert: true, new: true }
    );

    return data.access_token;
  })();

  try {
    return await tokenPromise;
  } finally {
    tokenPromise = null; // clear so future expiries can trigger a fresh refresh
  }
}

export async function getPathaoToken() {
  await dbConnect();
  const stored = await PathaoToken.findOne({});
  if (stored && stored.expires_at > Date.now() + TOKEN_EXPIRY_BUFFER_MS) {
    return stored.access_token;
  }
  return fetchNewToken();
}

export async function pathaoFetch(path, options = {}, isRetry = false, retriedServerError = false) {
  let token = await getPathaoToken();
  let res = await fetchWithTimeout(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 && !isRetry) {
    console.log("Pathao returned 401. Fetching a new token and retrying...");
    token = await fetchNewToken();
    res = await fetchWithTimeout(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
  }

  // Transient server-side errors: retry once after a short delay
  if (res.status >= 500 && !retriedServerError) {
    console.log(`Pathao returned ${res.status}. Retrying once after short delay...`);
    await new Promise((r) => setTimeout(r, 500));
    return pathaoFetch(path, options, isRetry, true);
  }

  const rawText = await res.text();
  console.log("Pathao raw response:", rawText.slice(0, 500));

  let json;
  try {
    json = JSON.parse(rawText);
  } catch (parseErr) {
    console.error("Pathao response was not valid JSON:", rawText.slice(0, 500));
    throw new Error("Pathao returned a non-JSON response — possible network/hosting issue");
  }

  if (!res.ok) {
    console.error("Pathao API error detail:", JSON.stringify(json, null, 2));
    throw new Error(json.message + (json.errors ? " — " + JSON.stringify(json.errors) : ""));
  }
  return json;
}