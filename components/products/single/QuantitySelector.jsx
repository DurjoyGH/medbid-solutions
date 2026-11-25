// components/products/single/QuantitySelector.jsx
import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ quantity, onIncrement, onDecrement, size = 'lg', min = 1, max }) {
  const h = size === 'sm' ? 'h-9' : 'h-12';
  const w = size === 'sm' ? 'w-9' : 'w-11';
  return (
    <div className={`inline-flex ${h} w-fit shrink-0 items-center self-start rounded-lg border border-ink/20 bg-white xl:self-auto`} role="group" aria-label="Quantity">
      <button
        type="button"
        onClick={onDecrement}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className={`flex h-full ${w} items-center justify-center rounded-l-lg text-ink transition-colors hover:bg-mist disabled:opacity-30`}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-live="polite" className={`tabular flex h-full min-w-9 items-center justify-center px-1 text-sm font-semibold text-ink`}>
        {quantity}
      </output>
      <button
        type="button"
        onClick={onIncrement}
        disabled={max != null && quantity >= max}
        aria-label="Increase quantity"
        className={`flex h-full ${w} items-center justify-center rounded-r-lg text-ink transition-colors hover:bg-mist disabled:opacity-30`}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
