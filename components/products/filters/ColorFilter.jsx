// components/products/filters/ColorFilter.jsx
// `colors` are the names stored on products, so they can be sent to the API as-is.
import useColorHex from '@/hooks/useColorHex';

export default function ColorFilter({ colors, selectedColors, onToggleColor }) {
  const getHex = useColorHex(colors);

  return (
    <div className="grid grid-cols-2 gap-1">
      {[...colors].sort((a, b) => a.localeCompare(b)).map((color) => {
        const isActive = selectedColors.includes(color);
        return (
          <button
            key={color}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggleColor(color)}
            className={`flex min-h-9 items-center gap-2.5 rounded-md px-1.5 text-left text-sm capitalize transition-colors hover:bg-mist ${isActive ? 'font-semibold text-ink' : 'text-ink/70'}`}
          >
            <span
              className={`h-[18px] w-[18px] shrink-0 rounded-full ring-1 ring-inset ring-ink/15 ${isActive ? 'outline-2 outline-offset-2 outline-ink [outline-style:solid]' : ''}`}
              style={{ backgroundColor: getHex(color) }}
              aria-hidden="true"
            />
            {color}
          </button>
        );
      })}
    </div>
  );
}
