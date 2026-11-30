// components/ui/Skeleton.jsx
// Shimmer skeleton primitives + layout-matched skeletons for every page type.
// The shimmer is pure CSS (.skeleton in styles/globals.css) and stops under
// prefers-reduced-motion.

export function Skeleton({ className = '', dark = false, as: Tag = 'div', style }) {
  return <Tag aria-hidden="true" className={`skeleton ${dark ? 'skeleton-dark' : ''} ${className}`} style={style} />;
}

export function SkeletonText({ lines = 3, className = '', lastWidth = '60%' }) {
  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          className="h-3.5"
          style={{ width: i === lines - 1 && lines > 1 ? lastWidth : '100%' }}
        />
      ))}
    </div>
  );
}

/** Wraps skeleton content with an accessible, polite status announcement. */
export function SkeletonRegion({ label = 'Loading…', children, className = '' }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/* ── Storefront ─────────────────────────────────────────────────────────── */

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden="true">
      <Skeleton className="aspect-[4/5] w-full rounded-xl" />
      <div className="mt-3 space-y-2 px-0.5">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-1 h-5 w-1/3" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, columns = 4 }) {
  const grid =
    columns === 6
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'
      : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4';
  return (
    <SkeletonRegion label="Loading products…">
      <div className={`grid gap-x-4 gap-y-8 sm:gap-x-5 ${grid}`}>
        {Array.from({ length: count }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function CatalogSkeleton() {
  return (
    <SkeletonRegion label="Loading products…" className="container-page pb-16 pt-6">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-4 h-9 w-72 max-w-full" />
      <div className="mt-8 flex gap-10">
        <div className="hidden w-64 shrink-0 space-y-6 lg:block">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="space-y-3 border-b border-ink/10 pb-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3.5 w-40" />
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3.5 w-36" />
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-6 flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-48 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function ProductDetailSkeleton() {
  return (
    <SkeletonRegion label="Loading product…" className="container-page pb-16 pt-4">
      <Skeleton className="h-3 w-64 max-w-full" />
      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
        <div className="flex flex-col gap-3 lg:h-[clamp(22rem,calc(100svh-14rem),40rem)] lg:flex-row-reverse">
          <Skeleton className="aspect-square max-h-[56svh] w-full rounded-2xl lg:aspect-auto lg:h-full lg:max-h-none lg:flex-1" />
          <div className="flex gap-2.5 lg:flex-col">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-16 w-16 rounded-lg sm:h-[72px] sm:w-[72px]" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-11/12" />
          <Skeleton className="h-14 w-full" />
          <SkeletonText lines={3} />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function HomeSkeleton() {
  return (
    <SkeletonRegion label="Loading…" className="container-page pb-16 pt-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Skeleton className="h-[420px] rounded-2xl" />
        <Skeleton className="hidden h-[420px] rounded-2xl lg:block" />
      </div>
      <Skeleton className="mt-14 h-8 w-56" />
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function ListRowsSkeleton({ rows = 3, withMedia = true }) {
  return (
    <div className="divide-y divide-ink/10" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 py-5">
          {withMedia && <Skeleton className="h-24 w-20 shrink-0 rounded-lg" />}
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3.5 w-1/3" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}

export function BagSkeleton() {
  return (
    <SkeletonRegion label="Loading your bag…" className="container-page pb-16 pt-6">
      <Skeleton className="h-9 w-48" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ListRowsSkeleton rows={3} />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </SkeletonRegion>
  );
}

export function CheckoutSkeleton() {
  return (
    <SkeletonRegion label="Loading checkout…" className="container-page pb-16 pt-6">
      <Skeleton className="h-9 w-40" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-6">
          <FormSkeleton fields={6} />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </SkeletonRegion>
  );
}

export function FormSkeleton({ fields = 4, columns = 2 }) {
  return (
    <div className={`grid gap-5 ${columns === 2 ? 'sm:grid-cols-2' : ''}`} aria-hidden="true">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** Where an order's progress and summary appear while it is being looked up. */
export function TrackResultSkeleton() {
  return (
    <SkeletonRegion label="Looking up your order…" className="space-y-5">
      <div className="card overflow-hidden">
        <div className="border-b border-ink/10 bg-mist/60 p-5 sm:p-6">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="mt-3 h-3.5 w-60 max-w-full" />
        </div>
        <div className="space-y-6 p-5 sm:p-6">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="card p-5 sm:p-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-4 h-20 w-full rounded-xl" />
        <div className="mt-4 flex items-center gap-4">
          <Skeleton className="h-16 w-16 shrink-0 rounded-lg" />
          <SkeletonText lines={2} className="flex-1" />
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function AccountSkeleton() {
  return (
    <SkeletonRegion label="Loading your account…" className="container-page pb-16 pt-6">
      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden space-y-2 lg:block">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
        </div>
        <div className="space-y-6">
          <Skeleton className="h-9 w-56" />
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
          <ListRowsSkeleton rows={3} withMedia={false} />
        </div>
      </div>
    </SkeletonRegion>
  );
}

/* ── Admin ──────────────────────────────────────────────────────────────── */

export function StatCardsSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card space-y-3 p-5">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 8, columns = 5 }) {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="flex gap-4 border-b border-ink/10 bg-mist px-4 py-3.5">
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-4 border-b border-ink/5 px-4 py-4 last:border-0">
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} className={`h-3.5 flex-1 ${c === 0 ? 'max-w-[40%]' : ''}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Admin page skeleton. `variant` matches the page's real layout:
 * dashboard (KPIs + table + side list), table (filters + table),
 * form (sections of fields), cards (grid of cards).
 */
export function AdminPageSkeleton({ variant = 'table', label = 'Loading…' }) {
  return (
    <SkeletonRegion label={label}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-3.5 w-72 max-w-full" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>

      {variant === 'dashboard' && (
        <>
          <StatCardsSkeleton />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <TableSkeleton rows={6} columns={6} />
            </div>
            <div className="card p-4">
              <ListRowsSkeleton rows={4} withMedia={false} />
            </div>
          </div>
        </>
      )}

      {variant === 'table' && (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-10 flex-1 rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg sm:w-44" />
          </div>
          <TableSkeleton />
        </>
      )}

      {variant === 'form' && (
        <div className="space-y-6">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="card space-y-5 p-5 sm:p-6">
              <Skeleton className="h-4 w-40" />
              <FormSkeleton fields={4} />
            </div>
          ))}
        </div>
      )}

      {variant === 'cards' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="card space-y-3 p-5">
              <Skeleton className="aspect-[16/9] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3.5 w-1/2" />
            </div>
          ))}
        </div>
      )}

      {variant === 'analytics' && (
        <>
          <StatCardsSkeleton />
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
          <div className="mt-6">
            <TableSkeleton rows={5} columns={4} />
          </div>
        </>
      )}
    </SkeletonRegion>
  );
}
