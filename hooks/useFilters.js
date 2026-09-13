// hooks/useFilters.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { PRICE_RANGE } from '@/constants/productFilters';

const initialFilters = {
  category: [], brand: [], type: [], color: [], size: [], deals: false,
  minPrice: PRICE_RANGE.min, maxPrice: PRICE_RANGE.max,
};

export default function useFilters() {
  const router = useRouter();
  const [filters, setFilters] = useState(initialFilters);

  useEffect(() => {
    if (!router.isReady) return;
    const { category, brand, type, color, size, deals } = router.query;
    const toArray = (v) => (v ? (Array.isArray(v) ? v : [v]) : []);
    setFilters((prev) => ({
      ...prev,
      category: toArray(category), brand: toArray(brand), type: toArray(type), color: toArray(color), size: toArray(size),
      deals: deals === 'true' || deals === '1',
    }));
  }, [router.isReady, router.query]);

  const toggleValue = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value] }));

  return {
    filters,
    toggleCategory: (v) => toggleValue('category', v),
    toggleBrand: (v) => toggleValue('brand', v),
    toggleType: (v) => toggleValue('type', v),
    toggleColor: (v) => toggleValue('color', v),
    toggleSize: (v) => toggleValue('size', v),
    toggleDealsOnly: () => setFilters((p) => ({ ...p, deals: !p.deals })),
    setPriceRange: ([minPrice, maxPrice]) => setFilters((p) => ({ ...p, minPrice, maxPrice })),
    clearAll: () => setFilters(initialFilters),
  };
}
