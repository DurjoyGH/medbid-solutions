// lib/client/checkoutAccess.js — checkout opens only through the bag's checkout
// button or "Buy Now", not by typing its address.
// Imported by pages/_app.js so the reset below runs on every full page load.
const KEY = 'checkoutAccess';

if (typeof window !== 'undefined') {
  // A fresh visit (typed address, bookmark, outside link) forgets earlier
  // access. A reload or Back/Forward keeps it.
  const [navigation] = window.performance.getEntriesByType('navigation');
  if (navigation?.type === 'navigate') window.sessionStorage.removeItem(KEY);
}

// Runs from <head> (pages/_document.js), before anything is drawn, so a typed
// or bookmarked /checkout never flashes the page while the app loads.
export const CHECKOUT_GUARD_SCRIPT = `(function () {
  if (location.pathname.replace(/\\/$/, '') !== '/checkout') return;
  var allowed = false;
  try {
    var navigation = performance.getEntriesByType('navigation')[0];
    allowed = (!navigation || navigation.type !== 'navigate') && sessionStorage.getItem('${KEY}') === '1';
  } catch (e) {}
  if (!allowed) {
    document.documentElement.style.display = 'none';
    location.replace('/shop');
  }
})();`;

export const allowCheckout = () => window.sessionStorage.setItem(KEY, '1');
export const hasCheckoutAccess = () => window.sessionStorage.getItem(KEY) === '1';
export const endCheckout = () => window.sessionStorage.removeItem(KEY);
