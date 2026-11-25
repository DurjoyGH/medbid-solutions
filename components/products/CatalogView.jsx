// components/products/CatalogView.jsx
// Shared listing UI for /shop and /search: header, active-filter chips,
// desktop sidebar, mobile filter sheet, product grid, pagination and
// layout-matched skeletons. Data/filter logic stays in the pages' hooks.
import { useEffect, useState } from 'react';
import { SlidersHorizontal, X, AlertTriangle, PackageSearch } from 'lucide-react';
import FilterSidebar from './filters/FilterSidebar';
import SortDropdown from './filters/SortDropdown';
import ProductGrid from './ProductGrid';
import Pagination from './pagination/Pagination';
import ProductBreadcrumb from './single/ProductBreadcrumb';
import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import { PRICE_RANGE } from '@/constants/productFilters';
import { colors as colorOptions } from '@/data/products/colorsData';
import { formatNumber, formatPrice } from '@/utils/format';

function ActiveChips({ filters, handlers, products }) {
  const nameFor = (slug, key) => {
    const p = products.find((x) => x[key]?.slug === slug);
    return p?.[key]?.name || slug;
  };
  const chips = [
    ...(filters.dealsOnly ? [{ key: 'deals', label: 'On Sale Only', onRemove: handlers.onToggleDealsOnly }] : []),
    ...filters.categories.map((v) => ({ key: `c-${v}`, label: nameFor(v, 'rootCategory'), onRemove: () => handlers.onToggleCategory(v) })),
    ...filters.types.map((v) => ({ key: `t-${v}`, label: v, onRemove: () => handlers.onToggleType(v) })),
    ...filters.brands.map((v) => ({ key: `b-${v}`, label: nameFor(v, 'brand'), onRemove: () => handlers.onToggleBrand(v) })),
    ...filters.colors.map((v) => ({ key: `col-${v}`, label: colorOptions.find((c) => c.id === v)?.label || v, onRemove: () => handlers.onToggleColor(v) })),
    ...filters.sizes.map((v) => ({ key: `s-${v}`, label: v, onRemove: () => handlers.onToggleSize(v) })),
    ...(filters.priceRange[0] !== PRICE_RANGE.min || filters.priceRange[1] !== PRICE_RANGE.max
      ? [
          {
            key: 'price',
            label: `${formatPrice(filters.priceRange[0])} – ${formatPrice(filters.priceRange[1])}`,
            onRemove: () => handlers.onPriceChange([PRICE_RANGE.min, PRICE_RANGE.max]),
          },
        ]
      : []),
  ];

  if (!chips.length) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove filter ${chip.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink pl-3 pr-2 text-[13px] font-medium text-white transition-colors hover:bg-ink/85"
        >
          {chip.label}
          <X size={14} aria-hidden="true" />
        </button>
      ))}
      <button type="button" onClick={handlers.onClearAll} className="h-8 rounded-full px-2 text-[13px] font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
        Clear All
      </button>
    </div>
  );
}

export default function CatalogView({
  title,
  description,
  breadcrumb,
  banner,
  filters,
  handlers,
  facetProducts,
  sortBy,
  onSortChange,
  result,
  currentPage,
  onPageChange,
  emptyState,
  countLabel = 'Products',
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { products, total, totalPages, loading, error } = result;

  useEffect(() => {
    if (!sheetOpen) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setSheetOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen]);

  const activeCount =
    filters.categories.length +
    filters.types.length +
    filters.brands.length +
    filters.colors.length +
    filters.sizes.length +
    (filters.dealsOnly ? 1 : 0) +
    (filters.priceRange[0] !== PRICE_RANGE.min || filters.priceRange[1] !== PRICE_RANGE.max ? 1 : 0);

  const sidebarProps = { filters, products: facetProducts, ...handlers };

  return (
    <>
      <header className="mb-6 sm:mb-8">
        {breadcrumb ? <ProductBreadcrumb items={breadcrumb} /> : null}
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h1 className="heading-display text-3xl text-ink sm:text-[40px]">{title}</h1>
          <p className="tabular pb-1 text-sm text-ink/55" aria-live="polite">
            {loading ? <Skeleton as="span" className="inline-block h-4 w-24 align-middle" /> : `${formatNumber(total)} ${countLabel}`}
          </p>
        </div>
        {description ? <div className="mt-2">{description}</div> : null}
      </header>

      {banner}

      <div className="flex gap-10 xl:gap-12">
        <aside aria-label="Product filters" className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain pb-6 pr-2" data-lenis-prevent="true">
            <FilterSidebar {...sidebarProps} />
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0 flex-1">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="btn btn-outline btn-sm h-10 lg:hidden"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal size={16} aria-hidden="true" /> Filters
              {activeCount > 0 ? <span className="tabular rounded-full bg-signal px-1.5 text-[11px] font-bold leading-[18px] text-ink">{activeCount}</span> : null}
            </button>
            <p className="hidden text-sm text-ink/55 lg:block">{activeCount > 0 ? `${activeCount} filter${activeCount > 1 ? 's' : ''} applied` : 'Showing all'}</p>
            <SortDropdown value={sortBy} onChange={onSortChange} />
          </div>

          <ActiveChips filters={filters} handlers={handlers} products={facetProducts} />

          {error ? (
            <EmptyState
              tone="error"
              icon={AlertTriangle}
              title="Products couldn’t load"
              description="Something went wrong. Please refresh and try again."
              action={{ label: 'Refresh', onClick: () => window.location.reload() }}
            />
          ) : loading ? (
            <ProductGridSkeleton count={12} />
          ) : products.length === 0 ? (
            emptyState || (
              <EmptyState
                icon={PackageSearch}
                title="No products match your filters"
                description="Try removing a filter or widening the price range."
                action={activeCount ? { label: 'Clear All', onClick: handlers.onClearAll } : { label: 'Browse all products', href: '/shop' }}
              />
            )
          ) : (
            <ProductGrid products={products} priorityCount={4} />
          )}

          {!loading && !error && products.length > 0 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />}
        </section>
      </div>

      {sheetOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setSheetOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-pop">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/10 px-5">
              <h2 className="font-display text-lg font-extrabold tracking-tight">Filters</h2>
              <button type="button" onClick={() => setSheetOpen(false)} aria-label="Close filters" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-mist">
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5" data-lenis-prevent="true">
              <FilterSidebar {...sidebarProps} hideHeader />
            </div>
            <div className="safe-bottom grid shrink-0 grid-cols-2 gap-2.5 border-t border-ink/10 p-4">
              <Button variant="outline" onClick={handlers.onClearAll}>
                Clear All
              </Button>
              <Button onClick={() => setSheetOpen(false)}>{loading ? 'Show results' : `Show ${formatNumber(total)}`}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
