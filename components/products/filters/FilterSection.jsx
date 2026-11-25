// components/products/filters/FilterSection.jsx
import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FilterSection({ title, defaultOpen = true, count = 0, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className="border-b border-ink/10 py-4">
      <h3>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls={id}
          className="flex min-h-9 w-full items-center justify-between gap-2 rounded-md text-left text-[15px] font-semibold text-ink"
        >
          <span className="flex items-center gap-2">
            {title}
            {count > 0 ? <span className="tabular rounded-full bg-signal px-1.5 text-[11px] font-bold leading-[18px] text-ink">{count}</span> : null}
          </span>
          <ChevronDown size={17} aria-hidden="true" className={`text-ink/50 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      <div id={id} hidden={!isOpen} className="mt-3">
        {children}
      </div>
    </div>
  );
}
