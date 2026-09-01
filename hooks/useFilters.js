// hooks/useFilters.js

import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { PRICE_RANGE } from '@/constants/productFilters';

// NOTE: "collections" filtering was removed earlier (the SRS has no
// Collection entity — only Category + Brand, per FR-004/FR-024/FR-025).
// dealsOnly is new here: previously "Deals" was only a *sort* (deals sorted
// to the top, but every product still shown) — this makes it an actual
// filter, so /shop?deals=true genuinely shows only discounted products.
const initialFilters = {
  categories: [],  // category slugs
  brands: [],      // brand slugs
  types: [],       // product type strings (subcategories)
  colors: [],
  sizes: [],
  dealsOnly: false,
  priceRange: [PRICE_RANGE.min, PRICE_RANGE.max],
};

export default function useFilters(products = []) {
  const router = useRouter();
  const [filters, setFilters] = useState(initialFilters);

  // Initialise filters from URL query params on first load
  useEffect(() => {
    if (router.isReady) {
      const { category, brand, type, color, size, deals } = router.query;
      setFilters((prev) => ({
        ...prev,
        categories: category
          ? (Array.isArray(category) ? category : [category])
          : [],
        brands: brand
          ? (Array.isArray(brand) ? brand : [brand])
          : [],
        types: type
          ? (Array.isArray(type) ? type : [type])
          : [],
        colors: color ? (Array.isArray(color) ? color : [color]) : [],
        sizes: size ? (Array.isArray(size) ? size : [size]) : [],
        dealsOnly: deals === 'true' || deals === '1',
      }));
    }
  }, [router.isReady, router.query]);

  const toggleValue = (key, value) => {
    setFilters((prev) => {
      const list = prev[key];
      const exists = list.includes(value);
      return {
        ...prev,
        [key]: exists ? list.filter((item) => item !== value) : [...list, value],
      };
    });
  };

  const toggleCategory = (value) => toggleValue('categories', value);
  const toggleBrand = (value) => toggleValue('brands', value);
  const toggleType = (value) => toggleValue('types', value);
  const toggleColor = (value) => toggleValue('colors', value);
  const toggleSize = (value) => toggleValue('sizes', value);

  const toggleDealsOnly = () => {
    setFilters((prev) => ({ ...prev, dealsOnly: !prev.dealsOnly }));
  };

  const setPriceRange = (range) => {
    setFilters((prev) => ({ ...prev, priceRange: range }));
  };

  const clearAll = () => setFilters(initialFilters);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // category is a populated object { name, slug } from DB, or a plain slug string in mock data
      const categorySlug = product.category?.slug ?? product.category;
      const matchesCategory =
        filters.categories.length === 0 || filters.categories.includes(categorySlug);

      // brand is a populated object { name, slug } from DB, or a plain slug string in mock data
      const brandSlug = product.brand?.slug ?? product.brand;
      const matchesBrand =
        filters.brands.length === 0 ||
        (brandSlug && filters.brands.includes(brandSlug));

      const matchesType = filters.types.length === 0 || filters.types.includes(product.type);

      const matchesColor =
        filters.colors.length === 0 ||
        product.colors.some((color) => filters.colors.includes(color));

      // Sizes stored as objects {size: "Standard", quantity: 10} — compare case-insensitively
      const matchesSize =
        filters.sizes.length === 0 ||
        product.sizes.some((item) => {
          const s = typeof item === 'string' ? item : item.size;
          return s && filters.sizes.some((f) => f.toLowerCase() === s.toLowerCase());
        });

      const matchesDeals = !filters.dealsOnly || Boolean(product.salePrice);

      const effectivePrice = product.salePrice ?? product.price;
      const matchesPrice =
        effectivePrice >= filters.priceRange[0] && effectivePrice <= filters.priceRange[1];

      return matchesCategory && matchesBrand && matchesType && matchesColor && matchesSize && matchesDeals && matchesPrice;
    });
  }, [products, filters]);

  return {
    filters,
    toggleCategory,
    toggleBrand,
    toggleType,
    toggleColor,
    toggleSize,
    toggleDealsOnly,
    setPriceRange,
    clearAll,
    filteredProducts,
  };
}
