// utils/getHex.js
// Resolves a colour name to a hex value. The full color-name-list dataset is
// ~1.3 MB, so it is loaded lazily (its own chunk) the first time a colour that
// is not in the static palette needs resolving, instead of shipping in every
// page's bundle. Components should use hooks/useColorHex to re-render once
// the dataset arrives.
import { colors as staticColors } from '@/data/products/colorsData';

const FALLBACK = '#cccccc';
const STATIC = new Map(staticColors.flatMap((c) => [[c.id.toLowerCase(), c.hex], [c.label.toLowerCase(), c.hex]]));

let fullList = null;
let loading = null;
const listeners = new Set();

export function loadColorNames() {
  if (fullList) return Promise.resolve(fullList);
  if (!loading) {
    loading = import('color-name-list')
      .then((mod) => {
        fullList = new Map(mod.colornames.map((c) => [c.name.toLowerCase(), c.hex]));
        listeners.forEach((fn) => fn());
        return fullList;
      })
      .catch(() => {
        loading = null;
        return null;
      });
  }
  return loading;
}

export function onColorNamesLoaded(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isColorListLoaded() {
  return Boolean(fullList);
}

export const getHex = (name) => {
  if (!name) return FALLBACK;
  const key = String(name).toLowerCase().trim();
  if (fullList?.has(key)) return fullList.get(key);
  if (STATIC.has(key)) return STATIC.get(key);
  if (typeof window !== 'undefined' && !fullList) loadColorNames();
  return FALLBACK;
};
