// pages/search/index.js
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { SlidersHorizontal } from 'lucide-react';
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

export default function SearchPage() {
  const router = useRouter();
  const { q } = router.query;

  const { filters, toggleCategory, toggleBrand, toggleType, toggleColor, toggleSize, toggleDealsOnly, setPriceRange, clearAll } = useFilters();
  const { sortBy, setSortBy } = useSort();
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const facetProducts = useProductFacets();

  useEffect(() => { setCurrentPage(1); }, [filters, sortBy, q]);

  const { products, total, totalPages, loading, error } = useProducts({
    filters: {
      category: filters.category, brand: filters.brand, type: filters.type, color: filters.color, size: filters.size,
      deals: filters.deals || undefined, minPrice: filters.minPrice, maxPrice: filters.maxPrice, q
    },
    sort: sortBy, page: currentPage, limit: PRODUCTS_PER_PAGE,
  });

  return (
    <>
      <Head>
        <title>{q ? `Search Results for "${q}"` : 'Search'} | MedBid Solutions</title>
        <meta name="robots" content="noindex, follow" />
      </Head>

      <ProductPageLayout title={`Search Results for "${q || ''}"`} breadcrumb={`Home / Search`} resultCount={total}>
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
            <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-[#272930]/20 pb-4 md:flex-row md:items-center">
              <div className="flex flex-wrap items-center gap-3 md:gap-4">
                <p className="text-sm text-black/60">
                  {loading ? 'Searching...' : `${total} Products Found`}
                </p>
                {q && !loading && (
                  <button
                    onClick={() => router.push('/shop')}
                    className="text-[10px] uppercase tracking-[0.1em] text-black/50 underline transition hover:text-black"
                  >
                    Clear Search
                  </button>
                )}
              </div>
              <div className="w-full md:w-auto self-start md:self-auto">
                <SortDropdown value={sortBy} onChange={setSortBy} />
              </div>
            </div>

            {error ? (
              <p className="py-20 text-center text-sm text-black/60">Something went wrong. Please refresh and try again.</p>
            ) : loading ? (
              <LoadingState text="Searching products…" />
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <p className="font-['Archivo'] font-extrabold uppercase text-3xl text-black">No results found</p>
                <p className="mt-3 text-xs text-black/50 uppercase tracking-widest">We couldn&apos;t find anything matching &quot;{q}&quot;</p>
                <button
                  onClick={() => router.push('/shop')}
                  className="mt-8 border border-[#272930]/30 px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930] transition hover:bg-[#272930] hover:text-white"
                >
                  Clear Search
                </button>
              </div>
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