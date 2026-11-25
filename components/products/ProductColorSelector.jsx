// components/products/ProductColorSelector.jsx
import { colors as colorOptions } from '@/data/products/colorsData';
import useColorHex from '@/hooks/useColorHex';

const MAX_VISIBLE = 5;

export default function ProductColorSelector({ colors = [], selectedColor, onSelect, size = 'sm' }) {
  const getHex = useColorHex(colors);
  if (!colors?.length) return null;

  const large = size === 'lg';
  const visible = large ? colors : colors.slice(0, MAX_VISIBLE);
  const extra = colors.length - visible.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Colors">
      {visible.map((colorId) => {
        const staticColor = colorOptions.find((option) => option.id === colorId);
        const hex = staticColor ? staticColor.hex : getHex(colorId);
        const label = staticColor ? staticColor.label : colorId;
        const isActive = selectedColor === colorId;

        return (
          <button
            key={colorId}
            type="button"
            aria-label={label}
            aria-pressed={isActive}
            title={label}
            onClick={(event) => {
              event.preventDefault();
              onSelect?.(colorId);
            }}
            className={`relative flex items-center justify-center rounded-full transition-shadow ${large ? 'h-9 w-9' : 'h-6 w-6'} ${
              isActive ? 'ring-2 ring-ink ring-offset-2' : 'hover:ring-1 hover:ring-ink/30 hover:ring-offset-1'
            }`}
          >
            <span className={`rounded-full ring-1 ring-inset ring-ink/15 ${large ? 'h-7 w-7' : 'h-4 w-4'}`} style={{ backgroundColor: hex }} />
          </button>
        );
      })}
      {extra > 0 ? <span className="tabular text-xs text-ink/55">+{extra}</span> : null}
    </div>
  );
}
