import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CarouselArrow({ direction = 'next', onClick, disabled, className = '' }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 'prev' ? 'Previous' : 'Next'}
      className={`flex h-12 w-12 items-center justify-center border-2 border-black bg-white text-black transition-all hover:bg-black hover:text-[#FFD400] disabled:cursor-not-allowed disabled:opacity-0 disabled:pointer-events-none ${className}`}
    >
      <Icon size={24} strokeWidth={1.75} />
    </button>
  );
}