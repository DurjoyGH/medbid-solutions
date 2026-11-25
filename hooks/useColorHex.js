// hooks/useColorHex.js
import { useEffect, useState } from 'react';
import { getHex, isColorListLoaded, loadColorNames, onColorNamesLoaded } from '@/utils/getHex';
import { colors as staticColors } from '@/data/products/colorsData';

const STATIC_IDS = new Set(staticColors.map((c) => c.id));

/**
 * Returns getHex and re-renders once the lazy colour dataset has loaded.
 * Pass the colour names in view so the dataset is only requested when one of
 * them is not part of the static palette.
 */
export default function useColorHex(names = []) {
  const [, setVersion] = useState(0);
  const needsList = names.some((n) => n && !STATIC_IDS.has(String(n).toLowerCase()));

  useEffect(() => {
    if (!needsList || isColorListLoaded()) return undefined;
    const off = onColorNamesLoaded(() => setVersion((v) => v + 1));
    loadColorNames();
    return off;
  }, [needsList]);

  return getHex;
}
