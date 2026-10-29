// components/products/filters/FilterSidebar.jsx

import FilterSection from './FilterSection';
import CategoryFilter from './CategoryFilter';
import BrandFilter from './BrandFilter';
import ColorFilter from './ColorFilter';
import SizeFilter from './SizeFilter';
import PriceFilter from './PriceFilter';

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
}) {
  return (
    <aside className="w-full lg:w-64 lg:flex-shrink-0">
      <div className="flex items-center justify-between border-b border-[#272930]/20 pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-black">Filters</p>
        <button
          type="button"
          onClick={onClearAll}
          className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/60 underline hover:text-black"
        >
          Clear All
        </button>
      </div>

      <FilterSection title="Availability">
        <label className="flex items-center gap-2.5 text-sm text-black">
          <input
            type="checkbox"
            checked={filters.dealsOnly}
            onChange={onToggleDealsOnly}
            className="h-3.5 w-3.5 accent-[#272930]"
          />
          On Sale Only
        </label>
      </FilterSection>

      <FilterSection title="Category">
        <CategoryFilter
          products={products}
          selectedCategories={filters.categories}
          selectedTypes={filters.types}
          onToggleCategory={onToggleCategory}
          onToggleType={onToggleType}
        />
      </FilterSection>

      <FilterSection title="Brand">
        <BrandFilter
          products={products}
          selectedBrands={filters.brands}
          onToggleBrand={onToggleBrand}
        />
      </FilterSection>

      <FilterSection title="Color">
        <ColorFilter selectedColors={filters.colors} onToggleColor={onToggleColor} />
      </FilterSection>

      <FilterSection title="Size / Variant">
        <SizeFilter selectedSizes={filters.sizes} onToggleSize={onToggleSize} products={products} />
      </FilterSection>

      <FilterSection title="Price">
        <PriceFilter priceRange={filters.priceRange} onChange={onPriceChange} />
      </FilterSection>
    </aside>
  );
}