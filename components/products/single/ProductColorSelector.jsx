import { colors as colorOptions } from '@/data/products/colorsData';
import { getHex } from '@/utils/getHex';

export default function ProductColorSelector({ colors = [], selectedColor, onSelect }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {colors.map((colorId) => {
        const staticColor = colorOptions.find((option) => option.id === colorId);
        const hex = staticColor ? staticColor.hex : getHex(colorId);
        const label = staticColor ? staticColor.label : colorId;
        const isActive = selectedColor === colorId;

        return (
          <button
            key={colorId}
            type="button"
            onClick={() => onSelect?.(colorId)}
            aria-label={label}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isActive
                ? 'border-[#272930] ring-2 ring-[#FFD400] ring-offset-2'
                : 'border-[#272930]/20 hover:border-[#272930]/50'
            }`}
          >
            <span className="h-6 w-6 rounded-full" style={{ backgroundColor: hex }} />
          </button>
        );
      })}
    </div>
  );
}