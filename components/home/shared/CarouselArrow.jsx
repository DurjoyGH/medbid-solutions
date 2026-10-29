import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CarouselArrow({ direction = 'next', onClick, disabled, className = '' }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 'prev' ? 'Previous' : 'Next'}
      className={`flex h-12 w-12 items-center justify-center border border-[#272930]/25 bg-white text-[#272930] transition-all hover:bg-[#272930] hover:text-[#FFD400] hover:border-[#272930] disabled:cursor-not-allowed disabled:opacity-0 disabled:pointer-events-none ${className}`}
    >
      <Icon size={24} strokeWidth={1.75} />
    </button>
  );
}