// components/products/filters/SizeFilter.jsx

import { useMemo } from 'react';

const SIZE_ORDER = ['xs', 'extra-small', 'small', 's', 'medium', 'm', 'large', 'l', 'extra-large', 'xl', 'xxl', '2xl'];

export default function SizeFilter({ selectedSizes, onToggleSize, products }) {
  const sizes = useMemo(() => {
    if (!products || products.length === 0) {
      return [
        { id: 'Small', label: 'Small' },
        { id: 'Medium', label: 'Medium' },
        { id: 'Large', label: 'Large' },
        { id: 'Extra Large', label: 'Extra Large' },
      ];
    }

    const seen = new Map();
    products.forEach((p) => {
      (p.sizes ?? []).forEach((item) => {
        const s = typeof item === 'string' ? item : item.size;
        if (s && !seen.has(s.toLowerCase())) {
          seen.set(s.toLowerCase(), s);
        }
      });
    });

    return Array.from(seen.values())
      .sort((a, b) => {
        const ai = SIZE_ORDER.indexOf(a.toLowerCase());
        const bi = SIZE_ORDER.indexOf(b.toLowerCase());
        if (ai === -1 && bi === -1) return a.localeCompare(b);
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      })
      .map((s) => ({ id: s, label: s }));
  }, [products]);

  return (
    <div className="flex flex-wrap gap-2">
      {sizes.map((size) => {
        const isActive = selectedSizes.some(
          (sel) => sel.toLowerCase() === size.id.toLowerCase()
        );

        return (
          <button
            key={size.id}
            type="button"
            onClick={() => onToggleSize(size.id)}
            className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition ${
              isActive
                ? 'border-[#272930] bg-[#272930] text-[#FFD400]'
                : 'border-[#272930]/30 text-[#272930] hover:border-[#272930]'
            }`}
          >
            {size.label}
          </button>
        );
      })}
    </div>
  );
}