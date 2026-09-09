// pages/shop/index.js
import Head from 'next/head';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SlidersHorizontal, Tag, X } from 'lucide-react';
import ProductPageLayout from '@/components/products/ProductPageLayout';
import FilterSidebar from '@/components/products/filters/FilterSidebar';
import SortDropdown from '@/components/products/filters/SortDropdown';
import ProductGrid from '@/components/products/ProductGrid';
import Pagination from '@/components/products/pagination/Pagination';
import useProducts from '@/hooks/useProducts';
import useFilters from '@/hooks/useFilters';
import useSort from '@/hooks/useSort';
import { PRODUCTS_PER_PAGE } from '@/constants/productFilters';

export default function ShopPage() {
  const { products, loading, error } = useProducts();
  const {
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
  } = useFilters(products);
  const { sortBy, setSortBy, sortedProducts } = useSort(filteredProducts);

  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy]);

  const totalPages = Math.max(Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE), 1);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
     <Head>
        <title>{filters.dealsOnly ? "Today's Deals | NovaMart" : 'Shop All Products | NovaMart'}</title>
        <meta name="description" content="Shop thousands of products across electronics, home & kitchen, beauty, sports and more — with secure payments and nationwide delivery from NovaMart." />
        <link rel="canonical" href="https://novamart.com/shop" />
        <meta property="og:title" content="Shop All | NovaMart" />
        <meta property="og:description" content="Browse the full NovaMart catalog across every category, with fast, reliable delivery." />
        <meta property="og:image" content="https://novamart.com/logo.png" />
        <meta property="og:url" content="https://novamart.com/shop" />
        <meta property="og:type" content="website" />
      </Head>
    <ProductPageLayout
      title={filters.dealsOnly ? "Today's Deals" : 'Shop All'}
      breadcrumb={filters.dealsOnly ? 'Home / Deals' : 'Home / Shop'}
      resultCount={sortedProducts.length}
    >
      {filters.dealsOnly && (
        <div className="mx-auto mb-8 flex max-w-[1440px] flex-col items-start gap-3 border-2 border-black bg-[#FFD400] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-black">
            <Tag size={14} strokeWidth={1.75} />
            Showing {sortedProducts.length} products currently on sale
          </p>
          <button
            type="button"
            onClick={toggleDealsOnly}
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-black underline hover:no-underline"
          >
            <X size={13} strokeWidth={2} />
            Clear
          </button>
        </div>
      )}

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
            onToggleBrand={toggleBrand}
            onToggleType={toggleType}
            onToggleColor={toggleColor}
            onToggleSize={toggleSize}
            onToggleDealsOnly={toggleDealsOnly}
            onPriceChange={setPriceRange}
            onClearAll={clearAll}
          />
        </div>

        <div className="flex-1">
          <div className="mb-8 flex flex-col items-start gap-4 border-b-2 border-black/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-black/60">
              {loading ? 'Loading...' : `${sortedProducts.length} Products`}
            </p>
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          {error ? (
            <p className="py-20 text-center text-sm text-black/60">
              Something went wrong. Please refresh and try again.
            </p>
          ) : loading ? (
            <p className="py-20 text-center text-sm text-black/60">Loading products…</p>
          ) : sortedProducts.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-sm text-black/60">
                {filters.dealsOnly ? 'No products are on sale right now.' : 'No products match your filters.'}
              </p>
              {filters.dealsOnly && (
                <Link
                  href="/shop"
                  className="mt-4 inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-black underline hover:text-[#B58900]"
                >
                  Browse the full catalog
                </Link>
              )}
            </div>
          ) : (
            <ProductGrid products={paginatedProducts} />
          )}

          {!loading && !error && sortedProducts.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </ProductPageLayout>
    </>
  );
}