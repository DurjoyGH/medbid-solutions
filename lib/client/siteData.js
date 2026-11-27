// lib/client/siteData.js
// Client-side, once-per-page-load cache for small site-wide payloads that
// every storefront page needs (announcement, maintenance flag, nav menu).
// Layout components remount on each navigation in this Pages Router app, so
// without this they would refetch on every route change.

let announcementPromise = null;
let navMenuPromise = null;
let settingsPromise = null;

export function loadPublicSettings() {
  if (!settingsPromise) {
    settingsPromise = fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((settings) => {
        if (!settings) settingsPromise = null; // try again on the next page
        return settings;
      });
  }
  return settingsPromise;
}

export function loadSiteStatus() {
  if (!announcementPromise) {
    announcementPromise = Promise.all([
      fetch('/api/homepage').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      loadPublicSettings(),
    ]).then(([home, settings]) => ({
      announcement: home?.announcement?.text || '',
      maintenance: Boolean(settings?.maintenanceMode),
    }));
  }
  return announcementPromise;
}

export function loadNavMenu() {
  if (!navMenuPromise) {
    navMenuPromise = fetch('/api/nav/menu')
      .then((r) => (r.ok ? r.json() : { categories: [], brands: [] }))
      .catch(() => {
        navMenuPromise = null;
        return { categories: [], brands: [] };
      });
  }
  return navMenuPromise;
}
