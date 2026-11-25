// components/products/filters/FilterSidebar.jsx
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

      <FilterSection title="Availability" count={filters.dealsOnly ? 1 : 0}>
        <CheckRow checked={filters.dealsOnly} onChange={onToggleDealsOnly}>
          On Sale Only
        </CheckRow>
      </FilterSection>

      <FilterSection title="Category" count={filters.categories.length + filters.types.length}>
        <CategoryFilter
          products={products}
          selectedCategories={filters.categories}
          selectedTypes={filters.types}
          onToggleCategory={onToggleCategory}
          onToggleType={onToggleType}
        />
      </FilterSection>

      <FilterSection title="Brand" count={filters.brands.length}>
        <BrandFilter products={products} selectedBrands={filters.brands} onToggleBrand={onToggleBrand} />
      </FilterSection>

      <FilterSection title="Color" count={filters.colors.length} defaultOpen={false}>
        <ColorFilter selectedColors={filters.colors} onToggleColor={onToggleColor} />
      </FilterSection>

      <FilterSection title="Size / Variant" count={filters.sizes.length} defaultOpen={false}>
        <SizeFilter selectedSizes={filters.sizes} onToggleSize={onToggleSize} products={products} />
      </FilterSection>

      <FilterSection title="Price" count={priceActive ? 1 : 0}>
        <PriceFilter priceRange={filters.priceRange} onChange={onPriceChange} />
      </FilterSection>
    </div>
  );
}
