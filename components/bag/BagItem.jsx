// components/bag/BagItem.jsx
import Image from 'next/image';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import QuantitySelector from '@/components/products/single/QuantitySelector';
import { formatPrice } from '@/utils/format';

export default function BagItem({ item, onQuantityChange, onRemove }) {
  const displayPrice = item.salePrice ?? item.price;
  const lineTotal = displayPrice * item.quantity;

  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <Link href={`/products/${item.slug}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-mist sm:h-32 sm:w-28" tabIndex={-1} aria-hidden="true">
        <Image src={item.image} alt="" fill sizes="112px" className="object-contain p-2 mix-blend-multiply" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {item.brand ? <p className="text-xs font-medium text-ink/50">{item.brand}</p> : null}
            <Link href={`/products/${item.slug}`} className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug text-ink hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
              {item.name}
            </Link>
            {(item.colorLabel || item.sizeLabel) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink/60">
                {item.colorLabel && (
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-inset ring-ink/20" style={{ backgroundColor: item.colorHex }} aria-hidden="true" />
                    {item.colorLabel}
                  </span>
                )}
                {item.sizeLabel && <span>Size: {item.sizeLabel}</span>}
              </div>
            )}
            <p className="price mt-1.5 text-[13px] text-ink/55">{formatPrice(displayPrice)} each</p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.name} from bag`}
            className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/45 transition-colors hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 size={17} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          <QuantitySelector
            size="sm"
            quantity={item.quantity}
            max={item.maxQuantity}
            onDecrement={() => onQuantityChange(item.id, item.quantity - 1)}
            onIncrement={() => onQuantityChange(item.id, item.quantity + 1)}
          />
          <div className="text-right">
            {item.salePrice ? <p className="price text-xs text-ink/40 line-through">{formatPrice(item.price * item.quantity)}</p> : null}
            <p className="price font-display text-lg font-bold text-ink">{formatPrice(lineTotal)}</p>
          </div>
        </div>
      </div>
    </li>
  );
}
