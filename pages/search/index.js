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
import useFilters from '@/hooks/useFilters';
import useSort from '@/hooks/useSort';
import { PRODUCTS_PER_PAGE } from '@/constants/productFilters';

export default function SearchPage() {
  const router = useRouter();
  const { q } = router.query;
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;
    
    let cancelled = false;
    
    async function fetchSearchResults() {
      if (!q || q.trim() === '') {
        setProducts([]);
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (!res.ok) throw new Error('Failed to fetch search results.');
        const data = await res.json();
        if (!cancelled) setProducts(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchSearchResults();
    return () => { cancelled = true; };
  }, [q, router.isReady]);

  const {
    filters,
    toggleCategory,
    toggleCollection,
    toggleType,
    toggleColor,
    toggleSize,
    setPriceRange,
    clearAll,
    filteredProducts,
  } = useFilters(products);
  const { sortBy, setSortBy, sortedProducts } = useSort(filteredProducts);

  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy, q]);

  const totalPages = Math.max(Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE), 1);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  return (
    <>
    <Head>
      <title>{q ? `Search Results for "${q}"` : 'Search'} | NovaMart</title>
      <meta name="robots" content="noindex, follow" />
    </Head>
    
    <ProductPageLayout 
      title={`Search Results for "${q || ''}"`} 
      breadcrumb={`Home / Search`} 
      resultCount={sortedProducts.length}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 lg:flex-row">
        <button
          type="button"
          onClick={() => setIsMobileFilterOpen((prev) => !prev)}
          className="flex items-center justify-between border-2 border-black px-4 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-black lg:hidden"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal size={14} strokeWidth={1.75} />
            Filters
          </span>
          <span>{isMobileFilterOpen ? 'Hide' : 'Show'}</span>
        </button>

        <div className={`${isMobileFilterOpen ? 'block' : 'hidden'} lg:block`}>
          <FilterSidebar
            filters={filters}
            products={products}
            onToggleCategory={toggleCategory}
            onToggleCollection={toggleCollection}
            onToggleType={toggleType}
            onToggleColor={toggleColor}
            onToggleSize={toggleSize}
            onPriceChange={setPriceRange}
            onClearAll={clearAll}
          />
        </div>

        <div className="flex-1">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b-2 border-black/10 pb-4 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              <p className="text-sm text-black/60">
                {loading ? 'Searching...' : `${sortedProducts.length} Products Found`}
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
            <p className="py-20 text-center text-sm text-black/60">
              Something went wrong. Please refresh and try again.
            </p>
          ) : loading ? (
            <p className="py-20 text-center text-sm text-black/60">Searching products…</p>
          ) : sortedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <p className="font-['Archivo'] font-extrabold uppercase text-3xl text-black">No results found</p>
              <p className="mt-3 text-xs text-black/50 uppercase tracking-widest">We couldn't find anything matching "{q}"</p>
              <button
                onClick={() => router.push('/shop')}
                className="mt-8 border-2 border-black px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-white"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <ProductGrid products={paginatedProducts} />
          )}

          {!loading && !error && sortedProducts.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>
    </ProductPageLayout>
    </>
  );
}