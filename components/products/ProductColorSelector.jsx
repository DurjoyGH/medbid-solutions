import { colors as colorOptions } from '@/data/products/colorsData';
import { getHex } from '@/utils/getHex';

export default function ProductColorSelector({ colors = [], selectedColor, onSelect, size = 'sm' }) {
  const dotSize = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';

  return (
    <div className="flex items-center gap-1.5">
      {colors.map((colorId) => {
        const staticColor = colorOptions.find((option) => option.id === colorId);
        const hex = staticColor ? staticColor.hex : getHex(colorId);
        const label = staticColor ? staticColor.label : colorId;
        const isActive = selectedColor === colorId;

        return (
          <button
            key={colorId}
            type="button"
            aria-label={label}
            onClick={(event) => {
              event.preventDefault();
              onSelect?.(colorId);
            }}
            className={`rounded-full border ${dotSize} transition ${
              isActive
                ? 'border-[#272930] ring-2 ring-[#FFD400] ring-offset-1'
                : 'border-[#272930]/20'
            }`}
            style={{ backgroundColor: hex }}
          />
        );
      })}
    </div>
  );
}