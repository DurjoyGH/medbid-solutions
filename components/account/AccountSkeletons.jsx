// components/account/AccountSkeletons.jsx — content-area skeletons inside AccountLayout.
import { FormSkeleton, ListRowsSkeleton, Skeleton, SkeletonRegion } from '@/components/ui/Skeleton';

export function AccountSkeletonContent({ variant = 'list', label = 'Loading…' }) {
  return (
    <SkeletonRegion label={label}>
      <div className="mb-6 space-y-2.5 border-b border-ink/10 pb-5">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-3.5 w-64 max-w-full" />
      </div>
      {variant === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <div className="card mt-6 space-y-5 p-6">
            <Skeleton className="h-5 w-40" />
            <div className="flex gap-7">
              <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
              <div className="flex-1">
                <FormSkeleton fields={4} />
              </div>
            </div>
          </div>
        </>
      )}
      {variant === 'list' && (
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="card p-5">
              <div className="mb-4 flex justify-between">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <ListRowsSkeleton rows={1} />
            </div>
          ))}
        </div>
      )}
      {variant === 'cards' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="card space-y-3 p-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ))}
        </div>
      )}
      {variant === 'form' && (
        <div className="card p-6">
          <FormSkeleton fields={4} />
        </div>
      )}
    </SkeletonRegion>
  );
}
