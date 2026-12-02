// hooks/useWishlist.js
// One shared wishlist store per page load. Previously every ProductCard and
// the navbar fetched /api/wishlist independently (N requests per grid); now
// all consumers read the same snapshot and the endpoint is hit once.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { StaffAccountError } from '@/utils/actionError';

const EMPTY = { ids: new Set(), count: 0 };
let snapshot = EMPTY;
let loadedFor = null; // user id the snapshot belongs to
let inflight = null;
const listeners = new Set();

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getSnapshot = () => snapshot;
const getServerSnapshot = () => EMPTY;

function setSnapshot(ids) {
  snapshot = { ids, count: ids.size };
  listeners.forEach((fn) => fn());
}

function idOf(item) {
  return String(item?._id || item?.id || item);
}

async function fetchWishlist(userKey, force = false) {
  if (!force && loadedFor === userKey && !inflight) return;
  if (inflight && !force) return inflight;
  loadedFor = userKey;
  inflight = axios
    .get('/api/wishlist')
    .then((res) => setSnapshot(new Set((res.data?.items || []).map(idOf))))
    .catch(() => setSnapshot(new Set()))
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export default function useWishlist() {
  const { data: session, status } = useSession();
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isStaff = session?.user?.accountType === 'admin';
  // Admin accounts have no wishlist, so none is loaded for them.
  const userKey = isStaff ? null : session?.user?.id || session?.user?.email || null;

  useEffect(() => {
    if (status === 'loading') return;
    if (!userKey) {
      loadedFor = null;
      if (snapshot.count) setSnapshot(new Set());
      return;
    }
    fetchWishlist(userKey);
  }, [status, userKey]);

  useEffect(() => {
    if (!userKey) return undefined;
    const refresh = () => fetchWishlist(userKey, true);
    window.addEventListener('wishlistUpdated', refresh);
    return () => window.removeEventListener('wishlistUpdated', refresh);
  }, [userKey]);

  const isWishlisted = useCallback((productId) => state.ids.has(String(productId)), [state]);

  /** Toggles a product; returns true when added, false when removed. */
  const toggle = useCallback(async (productId) => {
    if (isStaff) throw new StaffAccountError();
    const id = String(productId);
    const res = await axios.post('/api/wishlist', { productId: id });
    const next = new Set(snapshot.ids);
    const added = res.data?.added ?? !next.has(id);
    if (added) next.add(id);
    else next.delete(id);
    setSnapshot(next);
    return added;
  }, [isStaff]);

  return { itemCount: state.count, isWishlisted, toggle, isSignedIn: Boolean(session) };
}
