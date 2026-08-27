import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="mt-16 flex items-center justify-center gap-2 font-mono">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        aria-label="Previous page"
        className="flex h-9 w-9 items-center justify-center text-black transition hover:text-[#B58900] disabled:cursor-not-allowed disabled:opacity-20"
      >
        <ChevronLeft size={18} strokeWidth={1.75} />
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          className={`flex h-9 w-9 items-center justify-center text-sm font-bold transition ${
            page === currentPage
              ? 'bg-black text-[#FFD400]'
              : 'text-black/70 hover:text-black'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        className="flex h-9 w-9 items-center justify-center text-black transition hover:text-[#B58900] disabled:cursor-not-allowed disabled:opacity-20"
      >
        <ChevronRight size={18} strokeWidth={1.75} />
      </button>
    </div>
  );
}