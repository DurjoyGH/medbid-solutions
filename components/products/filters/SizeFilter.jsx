// components/products/filters/SizeFilter.jsx
const SIZE_ORDER = ['xs', 'extra-small', 'small', 's', 'medium', 'm', 'large', 'l', 'extra-large', 'xl', 'xxl', '2xl'];
const rank = (size) => {
  const i = SIZE_ORDER.indexOf(size.toLowerCase());
  return i === -1 ? SIZE_ORDER.length : i;
};

export default function SizeFilter({ sizes: available, selectedSizes, onToggleSize }) {
  const sizes = [...available].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));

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
