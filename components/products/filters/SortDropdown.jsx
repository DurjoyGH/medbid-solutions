import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { SORT_OPTIONS } from '@/constants/productFilters';

export default function SortDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = SORT_OPTIONS.find((opt) => opt.id === value) || SORT_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex items-center gap-2" ref={dropdownRef}>
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/60">
        Sort By
      </span>
      
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between min-w-[170px] border border-[#272930]/30 bg-transparent px-3 py-2 text-sm text-[#272930] transition-colors focus:outline-none"
        >
          <span>{selectedOption.label}</span>
          <ChevronDown size={14} strokeWidth={1.75} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute top-full right-0 mt-1 w-full z-50 border border-[#272930]/30 bg-white shadow-lg flex flex-col">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className={`block w-full text-left px-3 py-2 text-sm transition-colors ${
                  value === option.id 
                    ? 'bg-black text-[#FFD400]' 
                    : 'text-black hover:bg-black hover:text-[#FFD400]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}