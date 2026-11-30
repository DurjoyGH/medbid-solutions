// components/content/ContentSkeletons.jsx — one loader for each information and
// blog page, laid out like the page it stands in for (same containers, grids and
// card sizes), so nothing jumps when the real page arrives.
import { Skeleton, SkeletonRegion, SkeletonText } from '@/components/ui/Skeleton';

const times = (count, render) => Array.from({ length: count }, (_, i) => render(i));

// ─── Parts several pages share ───────────────────────────────────────────────

/** The title band (ContentHero). */
function Hero({ updated = false, intro = true }) {
  return (
    <div className="border-b border-ink/10 bg-mist">
      <div className="container-page pb-10 pt-6 sm:pb-14 sm:pt-8">
        <Skeleton className="h-3.5 w-36" />
        <Skeleton className="mt-8 h-10 w-full max-w-md sm:h-12 lg:h-14" />
        {intro && <SkeletonText lines={2} className="mt-5" />}
        {updated && <Skeleton className="mt-4 h-3 w-44" />}
      </div>
    </div>
  );
}

/** The key facts in a row of cards (HighlightStrip). `text`: cards with a few lines each. */
function Highlights({ text = false }) {
  return (
    <div className="container-page relative -mt-6 sm:-mt-8">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {times(4, (i) => (
          <div key={i} className="card flex items-start gap-4 p-5">
            <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              {text ? <SkeletonText lines={3} /> : <Skeleton className="h-3 w-full" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Contents list beside titled sections of ticked points (PolicySections). */
function Sections({ count = 3 }) {
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <div className="hidden space-y-4 lg:block">
          <Skeleton className="h-3.5 w-24" />
          {times(6, (i) => <Skeleton key={i} className="ml-4 h-3.5 w-40" />)}
        </div>
        <div className="space-y-12">
          {times(count, (s) => (
            <div key={s}>
              <div className="border-b border-ink/10 pb-3">
                <Skeleton className="h-7 w-64 max-w-full" />
              </div>
              <div className="mt-5 space-y-5">
                {times(3, (i) => (
                  <div key={i} className="flex gap-3.5">
                    <Skeleton className="h-6 w-6 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <Skeleton className="h-4 w-44 max-w-full" />
                      <SkeletonText lines={2} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The dark closing band (CtaBand). */
function Band() {
  return (
    <div className="container-page pb-16 sm:pb-20">
      <div className="flex flex-col items-start gap-5 rounded-2xl bg-ink p-6 sm:flex-row sm:items-center sm:p-10">
        <Skeleton dark className="h-12 w-12 shrink-0 rounded-xl" />
        <div className="w-full min-w-0 flex-1 space-y-2.5">
          <Skeleton dark className="h-7 w-64 max-w-full" />
          <Skeleton dark className="h-3.5 w-80 max-w-full" />
        </div>
        <Skeleton dark className="h-12 w-40 rounded-lg" />
      </div>
    </div>
  );
}

function BlogCards({ count }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {times(count, (i) => (
        <div key={i}>
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <Skeleton className="mt-4 h-3 w-32" />
          <Skeleton className="mt-3 h-5 w-11/12" />
          <SkeletonText lines={2} className="mt-3" />
          <Skeleton className="mt-4 h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

// ─── Pages ───────────────────────────────────────────────────────────────────

export function AboutSkeleton() {
  return (
    <SkeletonRegion label="Loading About Us…">
      <Hero />
      <Highlights />
      <div className="container-page grid grid-cols-1 gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <Skeleton className="h-9 w-3/4" />
          <SkeletonText lines={4} className="mt-5" />
          <SkeletonText lines={3} className="mt-4" />
          <Skeleton className="mt-8 h-12 w-40 rounded-lg" />
        </div>
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      </div>
      <div className="bg-mist py-16 sm:py-20">
        <div className="container-page">
          <Skeleton className="h-9 w-56" />
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {times(4, (i) => (
              <div key={i} className="card p-6 sm:p-8">
                <Skeleton className="h-6 w-40" />
                <SkeletonText lines={2} className="mt-4" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function ContactSkeleton() {
  const field = (label = 'w-24', box = 'h-11') => (
    <div className="space-y-2">
      <Skeleton className={`h-3 ${label}`} />
      <Skeleton className={`w-full rounded-lg ${box}`} />
    </div>
  );
  return (
    <SkeletonRegion label="Loading Contact Us…">
      <Hero />
      <div className="container-page py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <div className="space-y-3">
            {times(3, (i) => (
              <div key={i} className="card flex items-center gap-4 p-5">
                <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-5 w-3/4" />
                </div>
              </div>
            ))}
          </div>
          <div className="card flex flex-col gap-5 p-5 sm:p-8">
            <Skeleton className="h-6 w-48" />
            <div className="grid gap-5 sm:grid-cols-2">
              {field()}
              {field('w-28')}
            </div>
            {field('w-20')}
            {field('w-20', 'h-36')}
            <Skeleton className="h-12 w-full rounded-lg sm:w-44" />
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function FaqSkeleton() {
  return (
    <SkeletonRegion label="Loading FAQs…">
      <Hero />
      <div className="container-page space-y-12 py-14 sm:py-20">
        {times(3, (g) => (
          <div key={g}>
            <Skeleton className="h-6 w-44" />
            <div className="card mt-4 divide-y divide-ink/10">
              {times(3, (i) => (
                <div key={i} className="flex min-h-14 items-center justify-between gap-4 px-5 py-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Band />
    </SkeletonRegion>
  );
}

export function ShippingSkeleton() {
  return (
    <SkeletonRegion label="Loading Shipping & Delivery…">
      <Hero updated />
      <Highlights text />
      <Sections count={2} />
      <Band />
    </SkeletonRegion>
  );
}

export function ReturnsSkeleton() {
  return (
    <SkeletonRegion label="Loading Returns & Refunds…">
      <Hero updated />
      <Highlights text />
      <div className="container-page space-y-16 py-14 sm:py-20">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {['card', 'panel-muted'].map((box) => (
            <div key={box} className={`${box} p-6`}>
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-7 rounded-full" />
                <Skeleton className="h-6 w-40" />
              </div>
              <div className="mt-4 space-y-3">
                {times(4, (i) => <Skeleton key={i} className="h-4 w-11/12" />)}
              </div>
            </div>
          ))}
        </div>
        <div>
          <Skeleton className="h-9 w-56" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {times(4, (i) => (
              <div key={i} className="card flex gap-4 p-5">
                <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-40 max-w-full" />
                  <SkeletonText lines={2} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <Skeleton className="h-9 w-48" />
          <div className="card mt-6 divide-y divide-ink/10">
            {times(3, (i) => (
              <div key={i} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3.5 w-56 max-w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <Band />
    </SkeletonRegion>
  );
}

/** Privacy Policy and Terms of Service. */
export function LegalSkeleton() {
  return (
    <SkeletonRegion label="Loading…">
      <Hero updated />
      <Sections />
    </SkeletonRegion>
  );
}

export function BlogListSkeleton() {
  return (
    <SkeletonRegion label="Loading Guides & Specs…">
      <Hero />
      <div className="container-page pb-20 pt-10">
        <div className="flex gap-2 overflow-hidden sm:flex-wrap">
          {['w-14', 'w-32', 'w-28', 'w-36', 'w-24'].map((width) => <Skeleton key={width} className={`h-10 shrink-0 rounded-full ${width}`} />)}
        </div>
        <div className="mt-10">
          <BlogCards count={6} />
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function ArticleSkeleton() {
  return (
    <SkeletonRegion label="Loading article…">
      <div className="container-page pb-8 pt-6 sm:pt-8">
        <Skeleton className="h-3.5 w-64 max-w-full" />
        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-4 h-10 w-full sm:h-12" />
          <Skeleton className="mt-2 h-10 w-2/3 sm:h-12" />
          <Skeleton className="mt-4 h-4 w-56" />
        </div>
      </div>
      <div className="container-page">
        <Skeleton className="mx-auto aspect-[16/9] w-full max-w-5xl rounded-2xl" />
      </div>
      <div className="container-page py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 md:grid-cols-2 lg:gap-20">
          <div className="order-2 md:order-1">
            <Skeleton className="h-9 w-2/3" />
            <SkeletonText lines={5} className="mt-5" />
          </div>
          <Skeleton className="order-1 aspect-[4/5] w-full rounded-2xl md:order-2" />
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function SizeGuideSkeleton() {
  return (
    <SkeletonRegion label="Loading Size & Spec Guide…">
      <Hero />
      <div className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-5xl space-y-10">
          {times(2, (t) => (
            <div key={t} className="card overflow-hidden">
              <div className="px-5 py-5 sm:px-6">
                <Skeleton className="h-6 w-72 max-w-full" />
                <Skeleton className="mt-3 h-3.5 w-full max-w-xl" />
              </div>
              <div className="border-t border-ink/10">
                {times(5, (row) => (
                  <div key={row} className={`grid grid-cols-4 gap-4 px-5 py-4 ${row === 0 ? 'bg-mist' : 'border-t border-ink/10'}`}>
                    {times(4, (cell) => <Skeleton key={cell} className="h-3.5" />)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonRegion>
  );
}
