// components/products/filters/PriceFilter.jsx
import { PRICE_RANGE } from '@/constants/productFilters';
import { formatPrice } from '@/utils/format';

export default function PriceFilter({ priceRange, onChange }) {
  const [min, max] = priceRange;

  return (
    <div className="px-1">
      <div className="flex items-center justify-between gap-2">
        <span className="price rounded-md bg-mist px-2.5 py-1 text-sm font-semibold text-ink">{formatPrice(min)}</span>
        <span className="h-px flex-1 bg-ink/15" aria-hidden="true" />
        <span className="price rounded-md bg-mist px-2.5 py-1 text-sm font-semibold text-ink">{formatPrice(max)}</span>
      </div>
      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="price-min" className="mb-1.5 block text-xs text-ink/55">
            Minimum
          </label>
          <input
            id="price-min"
            type="range"
            min={PRICE_RANGE.min}
            max={PRICE_RANGE.max}
            step={100}
            value={min}
            onChange={(e) => onChange([Math.min(Number(e.target.value), max), max])}
            className="range-input"
          />
        </div>
        <div>
          <label htmlFor="price-max" className="mb-1.5 block text-xs text-ink/55">
            Maximum
          </label>
          <input
            id="price-max"
            type="range"
            min={PRICE_RANGE.min}
            max={PRICE_RANGE.max}
            step={100}
            value={max}
            onChange={(e) => onChange([min, Math.max(Number(e.target.value), min)])}
            className="range-input"
          />
        </div>
      </div>
    </div>
  );
}
