import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import useCart from '@/hooks/useCart';
import { actionError } from '@/utils/actionError';
import ProductBadge from '@/components/products/ProductBadge';
import { formatPrice } from '@/utils/format';

// A full-width row, so one or two saved items still fill the page.
export default function WishlistCard({ item, onRemove }) {
  const { addItem } = useCart();
  const [moving, setMoving] = useState(false);
  const hasSale = Boolean(item.salePrice);
  const isActive = item.status === 'Active';
  const href = `/products/${item.slug}`;

  const handleMoveToCart = async () => {
    const firstColor = item.colors?.[0] || '';
    const hasSizes = Array.isArray(item.sizes) && item.sizes.length > 0;
    const firstAvailableSize = item.sizes?.find((s) => (typeof s === 'string' ? true : s.quantity > 0));
    const sizeLabel = hasSizes ? (firstAvailableSize ? (typeof firstAvailableSize === 'string' ? firstAvailableSize : firstAvailableSize.size) : '') : 'No Size';

    if (hasSizes && !sizeLabel) {
      toast.error('This item is currently out of stock.');
      return;
    }
    setMoving(true);
    try {
      await addItem({ productId: item.id, product: item, quantity: 1, size: sizeLabel, color: firstColor });
      toast.success(`${item.name} moved to bag.`);
      onRemove(item.id, { silent: true });
    } catch (err) {
      toast.error(actionError(err, 'Failed to move item to bag.'));
    } finally {
      setMoving(false);
    }
  };

  const image = (
    <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-mist sm:w-32">
      <Image src={item.image} alt="" fill sizes="128px" className="object-contain p-2 mix-blend-multiply" />
    </div>
  );

  return (
    <article className="card relative flex flex-col gap-4 p-3 sm:flex-row sm:items-center sm:gap-6 sm:p-4">
      <div className="flex min-w-0 flex-1 items-center gap-4 pr-9 sm:pr-0">
        {isActive ? (
          <Link href={href} tabIndex={-1} aria-hidden="true">
            {image}
          </Link>
        ) : (
          <div className="opacity-70">{image}</div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            {!isActive && <ProductBadge label={item.status || 'Unavailable'} variant="muted" />}
            {hasSale && isActive && <ProductBadge label="Sale" variant="new" />}
            {item.isNew && isActive && <ProductBadge label="New" variant="sale" />}
          </div>
          {item.brand ? <p className="mt-1.5 text-xs text-ink/50">{item.brand}</p> : null}
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug sm:text-base">
            {isActive ? (
              <Link href={href} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
                {item.name}
              </Link>
            ) : (
              item.name
            )}
          </h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="price font-display text-lg font-extrabold">{formatPrice(item.salePrice ?? item.price)}</span>
            {hasSale && <span className="price text-sm text-ink/40 line-through">{formatPrice(item.price)}</span>}
          </p>
        </div>
      </div>

      <button type="button" onClick={handleMoveToCart} disabled={!isActive || moving} aria-busy={moving || undefined} className="btn btn-primary shrink-0 sm:min-w-44">
        <ShoppingBag size={16} aria-hidden="true" /> {moving ? 'Moving…' : 'Move to Bag'}
      </button>
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.name} from wishlist`}
        className="absolute right-2 top-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/55 transition-colors hover:bg-mist hover:text-ink sm:static"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </article>
  );
}
