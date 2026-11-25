// pages/shop/index.js
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { Tag, X, PackageSearch } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import ProductPageLayout from '@/components/products/ProductPageLayout';
import CatalogView from '@/components/products/CatalogView';
import useProducts from '@/hooks/useProducts';
import useProductFacets from '@/hooks/useProductFacets';
import useFilters from '@/hooks/useFilters';
import useSort from '@/hooks/useSort';
import { PRODUCTS_PER_PAGE } from '@/constants/productFilters';
import { formatNumber } from '@/utils/format';

export default function ShopPage() {
  const { filters, toggleCategory, toggleBrand, toggleType, toggleColor, toggleSize, toggleDealsOnly, setPriceRange, clearAll } = useFilters();
  const { sortBy, setSortBy } = useSort();
  const [currentPage, setCurrentPage] = useState(1);
  const facetProducts = useProductFacets();

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy]);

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
    },
    sort: sortBy,
    page: currentPage,
    limit: PRODUCTS_PER_PAGE,
  });

  const isDeals = filters.deals;
  const title = isDeals ? "Today's Deals" : 'Shop All';

  return (
    <>
      <Head>
        <title>{isDeals ? "Today's Deals | MedBid Solutions" : 'Shop All Products | MedBid Solutions'}</title>
      </Head>
      <ProductPageLayout>
        <CatalogView
          title={title}
          breadcrumb={[{ label: 'Home', href: '/' }, { label: isDeals ? 'Deals' : 'Shop' }]}
          banner={
            isDeals ? (
              <div className="mb-8 flex items-center justify-between gap-3 overflow-hidden rounded-xl bg-signal pl-4 pr-2 text-ink">
                <p className="flex items-center gap-2.5 py-3 text-sm font-semibold">
                  <Tag size={16} aria-hidden="true" /> Showing {formatNumber(result.total)} products currently on sale
                </p>
                <button type="button" onClick={toggleDealsOnly} className="btn btn-ghost btn-sm shrink-0 hover:!bg-ink/10">
                  <X size={15} aria-hidden="true" /> Clear
                </button>
              </div>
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
            isDeals ? (
              <EmptyState
                icon={PackageSearch}
                title="No products are on sale right now."
                description="New deals are added regularly — check back soon."
                action={{ label: 'Browse all products', href: '/shop' }}
              />
            ) : undefined
          }
        />
      </ProductPageLayout>
    </>
  );
}
