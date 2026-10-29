// components/products/single/ProductSizeSelector.jsx

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

export default function ProductSizeSelector({ sizes = [], selectedSize, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const normalizedSizes = sizes.map(s => typeof s === 'string' ? { size: s, quantity: 1 } : s);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSelected = (size) =>
    selectedSize != null && selectedSize.toLowerCase() === size.toLowerCase();

  if (sizes.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">Size / Variant</p>
        <Link
          href="#size-guide"
          className="text-[11px] uppercase tracking-[0.18em] text-black/50 underline hover:text-black"
        >
          Size Guide
        </Link>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex w-full items-center justify-between border border-[#272930]/30 bg-transparent px-4 py-3 text-sm text-[#272930] transition-colors focus:outline-none"
        >
          <span className={!selectedSize ? 'text-black/50' : ''}>
            {selectedSize ?? 'Select size'}
          </span>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 z-50 mt-1 flex w-full max-h-60 flex-col overflow-y-auto border border-[#272930]/30 bg-white shadow-lg">
            {normalizedSizes.map((item) => {
              const sizeName = item.size;
              const isOut = item.quantity === 0;
              return (
              <button
                key={sizeName}
                type="button"
                disabled={isOut}
                onClick={() => {
                  if (isOut) return;
                  onSelect?.(sizeName);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between w-full px-4 py-3 text-left text-sm transition-colors ${
                  isOut ? 'text-black/30 cursor-not-allowed bg-white' :
                  isSelected(sizeName)
                    ? 'bg-black text-[#FFD400]'
                    : 'text-black hover:bg-black hover:text-[#FFD400]'
                }`}
              >
                <span>{sizeName}</span>
                <span className={`text-[11px] ${isSelected(sizeName) && !isOut ? 'text-[#FFD400]/70' : 'opacity-70'}`}>
                  {isOut ? "(Out of stock)" : "(In stock)"}
                </span>
              </button>
            )})}
          </div>
        )}
      </div>
    </div>
  );
}