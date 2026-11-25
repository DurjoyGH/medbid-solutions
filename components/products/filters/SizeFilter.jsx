// components/products/filters/SizeFilter.jsx
import { useMemo } from 'react';

const SIZE_ORDER = ['xs', 'extra-small', 'small', 's', 'medium', 'm', 'large', 'l', 'extra-large', 'xl', 'xxl', '2xl'];
const DEFAULT_SIZES = ['Small', 'Medium', 'Large', 'Extra Large'];

export default function SizeFilter({ selectedSizes, onToggleSize, products }) {
  const sizes = useMemo(() => {
    if (!products || products.length === 0) return DEFAULT_SIZES;
    const seen = new Map();
    products.forEach((p) => {
      (p.sizes ?? []).forEach((item) => {
        const s = typeof item === 'string' ? item : item.size;
        if (s && !seen.has(s.toLowerCase())) seen.set(s.toLowerCase(), s);
      });
    });
    return Array.from(seen.values()).sort((a, b) => {
      const ai = SIZE_ORDER.indexOf(a.toLowerCase());
      const bi = SIZE_ORDER.indexOf(b.toLowerCase());
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }, [products]);

  return (
    <div className="flex flex-wrap gap-2">
      {sizes.map((size) => {
        const isActive = selectedSizes.some((sel) => sel.toLowerCase() === size.toLowerCase());
        return (
          <button
            key={size}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggleSize(size)}
            className={`min-h-9 rounded-lg border px-3 text-[13px] font-medium transition-colors ${
              isActive ? 'border-ink bg-ink text-white' : 'border-ink/20 text-ink hover:border-ink'
            }`}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}
