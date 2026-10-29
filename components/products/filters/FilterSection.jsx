import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FilterSection({ title, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#272930]/15 py-5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-black">{title}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.75}
          className={`text-black transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && <div className="mt-4">{children}</div>}
    </div>
  );
}