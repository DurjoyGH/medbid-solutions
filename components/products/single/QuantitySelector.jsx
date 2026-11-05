import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ quantity, onIncrement, onDecrement }) {
  return (
    <div className="flex h-[36px] sm:h-[38px] shrink-0 items-center border border-[#272930]/30">
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className="flex h-full w-8 sm:w-9 items-center justify-center text-black transition hover:bg-black hover:text-[#FFD400]"
      >
        <Minus size={14} strokeWidth={1.75} />
      </button>
      <span className="flex h-full w-9 sm:w-10 items-center justify-center font-mono text-xs sm:text-sm text-black">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className="flex h-full w-8 sm:w-9 items-center justify-center text-black transition hover:bg-black hover:text-[#FFD400]"
      >
        <Plus size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}