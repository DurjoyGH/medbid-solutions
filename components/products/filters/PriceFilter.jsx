import { PRICE_RANGE } from '@/constants/productFilters';

export default function PriceFilter({ priceRange, onChange }) {
  const [min, max] = priceRange;

  const handleMinChange = (event) => {
    const value = Number(event.target.value);
    onChange([Math.min(value, max), max]);
  };

  const handleMaxChange = (event) => {
    const value = Number(event.target.value);
    onChange([min, Math.max(value, min)]);
  };

  return (
    <div>
      <div className="flex items-center justify-between font-mono text-sm text-black">
        <span>৳{min.toLocaleString()}</span>
        <span>৳{max.toLocaleString()}</span>
      </div>

      <div className="mt-3 space-y-3">
        <input
          type="range"
          min={PRICE_RANGE.min}
          max={PRICE_RANGE.max}
          step={100}
          value={min}
          onChange={handleMinChange}
          className="price-range-slider w-full accent-[#272930]"
        />
        <input
          type="range"
          min={PRICE_RANGE.min}
          max={PRICE_RANGE.max}
          step={100}
          value={max}
          onChange={handleMaxChange}
          className="price-range-slider w-full accent-[#272930]"
        />
      </div>
    </div>
  );
}