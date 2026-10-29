import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ quantity, onIncrement, onDecrement }) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">Quantity</p>
      <div className="flex items-center border border-[#272930]/30 w-fit">
        <button
          type="button"
          onClick={onDecrement}
          aria-label="Decrease quantity"
          className="flex h-11 w-11 items-center justify-center text-black transition hover:bg-black hover:text-[#FFD400]"
        >
          <Minus size={14} strokeWidth={1.75} />
        </button>
        <span className="flex h-11 w-12 items-center justify-center font-mono text-sm text-black">
          {quantity}
        </span>
        <button
          type="button"
          onClick={onIncrement}
          aria-label="Increase quantity"
          className="flex h-11 w-11 items-center justify-center text-black transition hover:bg-black hover:text-[#FFD400]"
        >
          <Plus size={14} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}