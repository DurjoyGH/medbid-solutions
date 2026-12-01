// components/admin/lists/ListParts.jsx — pieces the admin lists share: filters,
// loading and empty states, and pagination.
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminBtn, AdminCard, AdminLoading, AdminSelect, EmptyState } from '@/components/admin/AdminShared';
import Pagination from '@/components/products/pagination/Pagination';
import { PAGE_SIZES } from '@/utils/pagination';

/** Status filter as a row of buttons. options: [{ value, label, count }] */
export function FilterChips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`h-9 rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
            value === option.value ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink hover:border-ink'
          }`}
        >
          {option.label}
          {option.count !== undefined && <span className="tabular ml-1.5 opacity-60">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Shows loading, failure and empty states; otherwise the list itself. */
export function ListState({ data, error, isLoading, onRetry, isEmpty, emptyMessage, children }) {
  if (error) {
    return (
      <AdminCard className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-danger" role="alert">{error}</p>
        <AdminBtn variant="ghost" onClick={onRetry}>Try again</AdminBtn>
      </AdminCard>
    );
  }
  if (!data) return <AdminLoading variant="rows" />;
  if (isEmpty) return <EmptyState message={emptyMessage} />;
  return <div className={isLoading ? 'opacity-60' : ''} aria-busy={isLoading}>{children}</div>;
}

/** Previous and next, for narrow screens and lists inside a dialog. */
export function Pager({ label, page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const arrow = 'flex h-9 w-9 items-center justify-center rounded-lg border border-ink/15 text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-30';
  return (
    <nav aria-label={label} className="flex items-center justify-center gap-3">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className={arrow}>
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      <span className="tabular text-[13px] text-ink/60" aria-live="polite">Page {page} of {totalPages}</span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page" className={arrow}>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

/** One page of a list that is already loaded. */
export function usePaged(items, pageSize) {
  const [wanted, setPage] = useState(1);
  const totalPages = Math.max(Math.ceil(items.length / pageSize), 1);
  const page = Math.min(wanted, totalPages); // the list may have become shorter
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, totalPages, setPage };
}

/** Under a list loaded a page at a time. `data` is the API's answer. */
export function ListFooter({ data, onPageChange, onPageSizeChange }) {
  if (!data?.total) return null;
  const first = (data.page - 1) * data.pageSize + 1;
  const change = (page) => {
    onPageChange(page);
    // The admin area scrolls inside itself, not the window.
    document.getElementById('admin-main')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col items-center gap-3 lg:flex-row lg:justify-between">
      <p className="tabular text-[13px] text-ink/55" aria-live="polite">Showing {first}–{first + data.items.length - 1} of {data.total}</p>
      <div className="hidden sm:block [&>nav]:mt-0">
        <Pagination currentPage={data.page} totalPages={data.totalPages} onPageChange={change} />
      </div>
      <div className="sm:hidden">
        <Pager label="Pagination" page={data.page} totalPages={data.totalPages} onChange={change} />
      </div>
      <AdminSelect aria-label="Rows per page" value={String(data.pageSize)} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="w-36">
        {PAGE_SIZES.map((size) => <option key={size} value={size}>{size} per page</option>)}
      </AdminSelect>
    </div>
  );
}
