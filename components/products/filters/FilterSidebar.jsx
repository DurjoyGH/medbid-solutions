// components/products/filters/FilterSidebar.jsx
// A section only appears when some product actually has that field.
import { useMemo } from 'react';
import FilterSection from './FilterSection';
import CategoryFilter from './CategoryFilter';
import BrandFilter from './BrandFilter';
import ColorFilter from './ColorFilter';
import SizeFilter from './SizeFilter';
import PriceFilter from './PriceFilter';
import CheckRow from './CheckRow';
import { PRICE_RANGE } from '@/constants/productFilters';

export default function FilterSidebar({
  filters,
  products,
  onToggleCategory,
  onToggleBrand,
  onToggleType,
  onToggleColor,
  onToggleSize,
  onToggleDealsOnly,
  onPriceChange,
  onClearAll,
  hideHeader = false,
}) {
  const priceActive = filters.priceRange[0] !== PRICE_RANGE.min || filters.priceRange[1] !== PRICE_RANGE.max;

  const facets = useMemo(() => {
    // Colors and sizes narrow to the selected category/type.
    const scoped = products.filter(
      (p) =>
        (!filters.categories.length || filters.categories.includes(p.rootCategory?.slug)) &&
        (!filters.types.length || filters.types.includes(p.category?.name))
    );
    // Selected values stay listed so they can always be unticked.
    const unique = (found, selected) => Array.from(new Set([...found.filter(Boolean), ...selected]));
    return {
      deals: products.some((p) => p.salePrice != null),
      categories: products.some((p) => p.rootCategory),
      brands: products.some((p) => p.brand?.slug),
      colors: unique(scoped.flatMap((p) => p.colors ?? []), filters.colors),
      sizes: unique(
        scoped.flatMap((p) => (p.sizes ?? []).map((s) => (typeof s === 'string' ? s : s.size))).filter((s) => s !== 'No Size'),
        filters.sizes
      ),
    };
  }, [products, filters.categories, filters.types, filters.colors, filters.sizes]);

  return (
    <div>
      {!hideHeader && (
        <div className="flex items-center justify-between border-b border-ink/10 pb-3">
          <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">Filters</h2>
          <button type="button" onClick={onClearAll} className="rounded-md px-1 text-sm font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
            Clear All
          </button>
        </div>
      )}

      {(facets.deals || filters.dealsOnly) && (
        <FilterSection title="Availability" count={filters.dealsOnly ? 1 : 0}>
          <CheckRow checked={filters.dealsOnly} onChange={onToggleDealsOnly}>
            On Sale Only
          </CheckRow>
        </FilterSection>
      )}

      {facets.categories && (
        <FilterSection title="Category" count={filters.categories.length + filters.types.length}>
          <CategoryFilter
            products={products}
            selectedCategories={filters.categories}
            selectedTypes={filters.types}
            onToggleCategory={onToggleCategory}
            onToggleType={onToggleType}
          />
        </FilterSection>
      )}

      {facets.brands && (
        <FilterSection title="Brand" count={filters.brands.length}>
          <BrandFilter products={products} selectedBrands={filters.brands} onToggleBrand={onToggleBrand} />
        </FilterSection>
      )}

      {facets.colors.length > 0 && (
        <FilterSection title="Color" count={filters.colors.length} defaultOpen={false}>
          <ColorFilter colors={facets.colors} selectedColors={filters.colors} onToggleColor={onToggleColor} />
        </FilterSection>
      )}

      {facets.sizes.length > 0 && (
        <FilterSection title="Size / Variant" count={filters.sizes.length} defaultOpen={false}>
          <SizeFilter sizes={facets.sizes} selectedSizes={filters.sizes} onToggleSize={onToggleSize} />
        </FilterSection>
      )}

      <FilterSection title="Price" count={priceActive ? 1 : 0}>
        <PriceFilter priceRange={filters.priceRange} onChange={onPriceChange} />
      </FilterSection>
    </div>
  );
}
