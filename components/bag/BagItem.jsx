// components/bag/BagItem.jsx
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';

export default function BagItem({ item, onQuantityChange, onRemove }) {
  const displayPrice = item.salePrice ?? item.price;
  const lineTotal = displayPrice * item.quantity;

  return (
    <div className="flex gap-5 border-b border-[#272930]/20 py-7 sm:gap-8">
      <Link
        href={`/products/${item.slug}`}
        className="relative h-[120px] w-[90px] flex-shrink-0 overflow-hidden border border-[#272930]/20 bg-[#F5F5F5] sm:h-[150px] sm:w-[110px]"
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="110px"
          className="object-contain transition-transform duration-500 hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-black/50">
              {item.brand}
            </p>
            <Link
              href={`/products/${item.slug}`}
              className="mt-1 block font-['Archivo'] font-bold text-base text-black hover:text-[#B58900] transition"
            >
              {item.name}
            </Link>

            <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-black/60 leading-none">
              {item.colorLabel && (
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-[10px] w-[10px] shrink-0 rounded-full border border-[#272930]/30"
                    style={{ backgroundColor: item.colorHex }}
                  />
                  <span className="translate-y-[2px]">{item.colorLabel}</span>
                </span>
              )}
              {item.colorLabel && item.sizeLabel && (
                <span className="translate-y-[2px]">&middot;</span>
              )}
              {item.sizeLabel && (
                <span className="translate-y-[2px]">{item.sizeLabel}</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label="Remove item"
            className="flex-shrink-0 p-1 text-black/40 transition hover:text-black"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center border border-[#272930]/30">
            <button
              type="button"
              onClick={() => onQuantityChange(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center text-black transition hover:bg-[#272930] hover:text-[#FFD400] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Minus size={12} strokeWidth={1.75} />
            </button>
            <span className="flex h-8 w-10 items-center justify-center font-mono text-[11px] text-black">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
              disabled={item.quantity >= item.maxQuantity}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center text-black transition hover:bg-[#272930] hover:text-[#FFD400] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Plus size={12} strokeWidth={1.75} />
            </button>
          </div>

          <div className="text-right font-mono">
            {item.salePrice && (
              <p className="text-[11px] text-black/40 line-through">
                ৳{(item.price * item.quantity).toLocaleString()}
              </p>
            )}
            <p className="text-sm font-bold text-black">
              ৳{lineTotal.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}