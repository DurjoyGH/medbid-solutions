import { colors } from '@/data/products/colorsData';

export default function ColorFilter({ selectedColors, onToggleColor }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {colors.map((color) => {
        const isActive = selectedColors.includes(color.id);

        return (
          <button
            key={color.id}
            type="button"
            onClick={() => onToggleColor(color.id)}
            className="flex items-center gap-2.5 text-left"
          >
            <span
              className={`h-4 w-4 flex-shrink-0 rounded-full border ${
                isActive
                  ? 'border-[#272930] ring-2 ring-[#FFD400] ring-offset-1'
                  : 'border-[#272930]/20'
              }`}
              style={{ backgroundColor: color.hex }}
            />
            <span className={`text-sm ${isActive ? 'text-black' : 'text-black/70'}`}>
              {color.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}