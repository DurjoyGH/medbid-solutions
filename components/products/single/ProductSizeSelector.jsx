// components/products/single/ProductSizeSelector.jsx
// Variants as a visible option grid instead of a hidden dropdown: stock state
// is readable at a glance and each option is a single tap.
import Link from 'next/link';

export default function ProductSizeSelector({ sizes = [], selectedSize, onSelect }) {
  if (sizes.length === 0) return null;
  const normalized = sizes.map((s) => (typeof s === 'string' ? { size: s, quantity: 1 } : s));
  const isSelected = (size) => selectedSize != null && selectedSize.toLowerCase() === size.toLowerCase();

  return (
    <fieldset>
      <div className="mb-2.5 flex items-center justify-between">
        <legend className="text-sm font-semibold text-ink">
          Size / Variant
          {selectedSize ? <span className="ml-1.5 font-normal text-ink/60">— {selectedSize}</span> : null}
        </legend>
        <Link href="#size-guide" className="text-sm text-ink/60 underline underline-offset-4 hover:text-ink">
          Size Guide
        </Link>
      </div>
      <div className="flex flex-wrap gap-2">
        {normalized.map((item) => {
          const isOut = item.quantity === 0;
          const active = isSelected(item.size);
          return (
            <button
              key={item.size}
              type="button"
              disabled={isOut}
              aria-pressed={active}
              onClick={() => !isOut && onSelect?.(item.size)}
              className={`min-h-11 min-w-14 rounded-lg border px-4 text-sm font-medium transition-colors ${
                isOut
                  ? 'cursor-not-allowed border-dashed border-ink/15 text-ink/35'
                  : active
                    ? 'border-ink bg-ink text-white'
                    : 'border-ink/20 bg-white text-ink hover:border-ink'
              }`}
            >
              <span className={isOut ? 'line-through' : ''}>{item.size}</span>
              <span className="sr-only">{isOut ? ' (Out of stock)' : ' (In stock)'}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
