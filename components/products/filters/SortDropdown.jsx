// components/products/filters/SortDropdown.jsx
import Select from '@/components/ui/Select';
import { SORT_OPTIONS } from '@/constants/productFilters';

export default function SortDropdown({ value, onChange }) {
  return (
    <div className="flex items-center gap-2.5">
      <label htmlFor="sort-by" className="hidden whitespace-nowrap text-sm text-ink/60 sm:block">
        Sort by
      </label>
      <Select
        id="sort-by"
        aria-label="Sort by"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={SORT_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
        className="h-10 w-full min-w-[11rem] font-medium sm:w-auto"
      />
    </div>
  );
}
