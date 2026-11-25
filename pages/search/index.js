// pages/search/index.js
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { SearchX } from 'lucide-react';
import ProductPageLayout from '@/components/products/ProductPageLayout';
import CatalogView from '@/components/products/CatalogView';
import EmptyState from '@/components/ui/EmptyState';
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
  const facetProducts = useProductFacets();

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy, q]);

  const result = useProducts({
    filters: {
      category: filters.category,
      brand: filters.brand,
      type: filters.type,
      color: filters.color,
      size: filters.size,
      deals: filters.deals || undefined,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      q,
    },
    sort: sortBy,
    page: currentPage,
    limit: PRODUCTS_PER_PAGE,
  });

  return (
    <>
      <Head>
        <title>{`${q ? `Search Results for “${q}”` : 'Search'} | MedBid Solutions`}</title>
        <meta name="robots" content="noindex, follow" />
      </Head>

      <ProductPageLayout>
        <CatalogView
          title={q ? `Search Results for “${q}”` : 'Search'}
          countLabel="Products Found"
          breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Search' }]}
          description={
            q ? (
              <button type="button" onClick={() => router.push('/shop')} className="text-sm font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
                Clear Search
              </button>
            ) : null
          }
          filters={{
            categories: filters.category,
            brands: filters.brand,
            types: filters.type,
            colors: filters.color,
            sizes: filters.size,
            priceRange: [filters.minPrice, filters.maxPrice],
            dealsOnly: filters.deals,
          }}
          handlers={{
            onToggleCategory: toggleCategory,
            onToggleBrand: toggleBrand,
            onToggleType: toggleType,
            onToggleColor: toggleColor,
            onToggleSize: toggleSize,
            onToggleDealsOnly: toggleDealsOnly,
            onPriceChange: setPriceRange,
            onClearAll: clearAll,
          }}
          facetProducts={facetProducts}
          sortBy={sortBy}
          onSortChange={setSortBy}
          result={result}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          emptyState={
            <EmptyState
              icon={SearchX}
              title="No results found"
              description={`We couldn’t find anything matching “${q || ''}”. Check the spelling or try a broader term.`}
              action={{ label: 'Clear Search', onClick: () => router.push('/shop') }}
            />
          }
        />
      </ProductPageLayout>
    </>
  );
}
