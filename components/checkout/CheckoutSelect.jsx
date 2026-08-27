import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export default function CheckoutSelect({ label, value, onChange, options, placeholder, error, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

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
          onClick={() => setIsOpen(!isOpen)}
          className={`flex w-full items-center justify-between border-2 ${
            error ? 'border-[#B3261E]' : 'border-black'
          } bg-transparent px-4 py-3 text-left text-sm transition focus:outline-none ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <span className={selectedOption ? 'text-black' : 'text-black/40'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            size={14}
            strokeWidth={1.75}
            className={`flex-shrink-0 text-black/60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && !disabled && (
          <div className="absolute top-full left-0 z-50 mt-1 flex max-h-60 w-full flex-col overflow-y-auto border-2 border-black bg-white shadow-lg theme-scrollbar">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => { onChange(option.value); setIsOpen(false); }}
                className={`block w-full px-4 py-3 text-left text-sm transition-colors ${
                  String(value) === String(option.value)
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