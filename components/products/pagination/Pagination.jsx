// components/products/pagination/Pagination.jsx
import { ChevronLeft, ChevronRight } from 'lucide-react';

function pageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
}

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const go = (page) => {
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const arrow = 'flex h-10 w-10 items-center justify-center rounded-lg border border-ink/15 text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-30';

  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1.5">
      <button type="button" onClick={() => go(Math.max(currentPage - 1, 1))} disabled={currentPage === 1} aria-label="Previous page" className={arrow}>
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      {pageList(currentPage, totalPages).map((page, i) =>
        page === '…' ? (
          <span key={`gap-${i}`} className="w-6 text-center text-ink/40" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            onClick={() => go(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            aria-label={`Page ${page}`}
            className={`tabular h-10 min-w-10 rounded-lg px-2 text-sm font-semibold transition-colors ${
              page === currentPage ? 'bg-ink text-white' : 'text-ink/70 hover:bg-mist hover:text-ink'
            }`}
          >
            {page}
          </button>
        )
      )}
      <button type="button" onClick={() => go(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages} aria-label="Next page" className={arrow}>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
