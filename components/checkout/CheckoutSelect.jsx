import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export default function CheckoutSelect({ label, value, onChange, options, placeholder, error, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  const filteredOptions = search.trim()
    ? options.filter((opt) => opt.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div className="w-full" ref={ref}>
      {label && (
        <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              setIsOpen(!isOpen);
              setSearch('');
            }
          }}
          className={`flex w-full items-center justify-between border ${
            error ? 'border-[#B3261E]' : 'border-[#272930]/30 focus:border-[#272930]/70'
          } bg-transparent px-4 py-3 text-left text-sm transition focus:outline-none ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <span className={selectedOption ? 'text-black font-medium' : 'text-black/40'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            size={14}
            strokeWidth={1.75}
            className={`flex-shrink-0 text-black/60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && !disabled && (
          <div className="absolute top-full left-0 z-50 mt-1 flex max-h-64 w-full flex-col overflow-hidden border border-[#272930]/30 bg-white shadow-lg">
            {options.length > 8 && (
              <div className="border-b border-[#272930]/15 p-2 bg-[#F9F9F9]">
                <input
                  type="text"
                  placeholder="Type to search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full border border-[#272930]/25 bg-white px-3 py-1.5 text-xs text-[#272930] placeholder:text-[#272930]/40 focus:border-[#272930]/60 focus:outline-none"
                  autoFocus
                />
              </div>
            )}
            <div className="overflow-y-auto max-h-52 theme-scrollbar">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`block w-full px-4 py-2.5 text-left text-sm transition-colors ${
                      String(value) === String(option.value)
                        ? 'bg-black text-[#FFD400]'
                        : 'text-black hover:bg-black hover:text-[#FFD400]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-xs text-black/50 text-center">
                  No matches found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}