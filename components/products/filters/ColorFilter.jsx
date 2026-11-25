// components/products/filters/ColorFilter.jsx
import { colors } from '@/data/products/colorsData';

export default function ColorFilter({ selectedColors, onToggleColor }) {
  return (
    <div className="grid grid-cols-2 gap-1">
      {colors.map((color) => {
        const isActive = selectedColors.includes(color.id);
        return (
          <button
            key={color.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggleColor(color.id)}
            className={`flex min-h-9 items-center gap-2.5 rounded-md px-1.5 text-left text-sm transition-colors hover:bg-mist ${isActive ? 'font-semibold text-ink' : 'text-ink/70'}`}
          >
            <span
              className={`h-[18px] w-[18px] shrink-0 rounded-full ring-1 ring-inset ring-ink/15 ${isActive ? 'outline-2 outline-offset-2 outline-ink [outline-style:solid]' : ''}`}
              style={{ backgroundColor: color.hex }}
              aria-hidden="true"
            />
            {color.label}
          </button>
        );
      })}
    </div>
  );
}
