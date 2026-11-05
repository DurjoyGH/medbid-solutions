// pages/shop/index.js
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { SlidersHorizontal, Tag, X } from 'lucide-react';
import ProductPageLayout from '@/components/products/ProductPageLayout';
import FilterSidebar from '@/components/products/filters/FilterSidebar';
import SortDropdown from '@/components/products/filters/SortDropdown';
import ProductGrid from '@/components/products/ProductGrid';
import Pagination from '@/components/products/pagination/Pagination';
import LoadingState from '@/components/ui/LoadingState';
import useProducts from '@/hooks/useProducts';
import useProductFacets from '@/hooks/useProductFacets';
import useFilters from '@/hooks/useFilters';
import useSort from '@/hooks/useSort';
import { PRODUCTS_PER_PAGE } from '@/constants/productFilters';

export default function ShopPage() {
  const { filters, toggleCategory, toggleBrand, toggleType, toggleColor, toggleSize, toggleDealsOnly, setPriceRange, clearAll } = useFilters();
  const { sortBy, setSortBy } = useSort();
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const facetProducts = useProductFacets();

  useEffect(() => { setCurrentPage(1); }, [filters, sortBy]);

  const { products, total, totalPages, loading, error } = useProducts({
    filters: { category: filters.category, brand: filters.brand, type: filters.type, color: filters.color, size: filters.size, deals: filters.deals || undefined, minPrice: filters.minPrice, maxPrice: filters.maxPrice },
    sort: sortBy, page: currentPage, limit: PRODUCTS_PER_PAGE,
  });

  return (
    <>
      <Head><title>{filters.deals ? "Today's Deals | MedBid Solutions" : 'Shop All Products | MedBid Solutions'}</title></Head>
      <ProductPageLayout title={filters.deals ? "Today's Deals" : 'Shop All'} breadcrumb={filters.deals ? 'Home / Deals' : 'Home / Shop'} resultCount={total}>
        {filters.deals && (
          <div className="mx-auto mb-8 flex max-w-[1440px] items-center justify-between gap-3 border border-[#272930]/20 bg-[#FFD400] px-5 py-3.5">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-black"><Tag size={14} strokeWidth={1.75} /> Showing {total} products currently on sale</p>
            <button onClick={toggleDealsOnly} className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-black underline hover:no-underline"><X size={13} strokeWidth={2} /> Clear</button>
          </div>
        )}

        <div className="mx-auto flex max-w-[1440px] flex-col gap-10 lg:flex-row">
          <button onClick={() => setIsMobileFilterOpen((p) => !p)} className="flex items-center justify-between border border-[#272930]/30 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930] lg:hidden">
            <span className="flex items-center gap-2"><SlidersHorizontal size={14} strokeWidth={1.75} /> Filters</span>
            <span>{isMobileFilterOpen ? 'Hide' : 'Show'}</span>
          </button>

          <div className={`${isMobileFilterOpen ? 'block' : 'hidden'} lg:block`}>
            <FilterSidebar
              filters={{ categories: filters.category, brands: filters.brand, types: filters.type, colors: filters.color, sizes: filters.size, priceRange: [filters.minPrice, filters.maxPrice], dealsOnly: filters.deals }}
              products={facetProducts}
              onToggleCategory={toggleCategory} onToggleBrand={toggleBrand} onToggleType={toggleType}
              onToggleColor={toggleColor} onToggleSize={toggleSize} onToggleDealsOnly={toggleDealsOnly}
              onPriceChange={setPriceRange} onClearAll={clearAll}
            />
          </div>

          <div className="flex-1">
            <div className="mb-8 flex items-center justify-between border-b border-[#272930]/20 pb-4">
              <p className="text-sm text-black/60">{loading ? 'Loading...' : `${total} Products`}</p>
              <SortDropdown value={sortBy} onChange={setSortBy} />
            </div>

            {error ? (
              <p className="py-20 text-center text-sm text-black/60">Something went wrong. Please refresh and try again.</p>
            ) : loading ? (
              <LoadingState text="Loading products…" />
            ) : products.length === 0 ? (
              <p className="py-20 text-center text-sm text-black/60">{filters.deals ? 'No products are on sale right now.' : 'No products match your filters.'}</p>
            ) : (
              <ProductGrid products={products} />
            )}

            {!loading && !error && products.length > 0 && (
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            )}
          </div>
        </div>
      </ProductPageLayout>
    </>
  );
}