// components/wishlist/WishlistCard.jsx
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import useCart from '@/hooks/useCart';
import ProductBadge from '@/components/products/ProductBadge';
import { formatPrice } from '@/utils/format';

export default function WishlistCard({ item, onRemove }) {
  const { addItem } = useCart();
  const [moving, setMoving] = useState(false);
  const hasSale = Boolean(item.salePrice);
  const isActive = item.status === 'Active';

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
    } catch {
      toast.error('Failed to move item to bag.');
    } finally {
      setMoving(false);
    }
  };

  const image = (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-mist">
      <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 22vw, 48vw" className="object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]" />
    </div>
  );

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        {isActive ? (
          <Link href={`/products/${item.slug}`} tabIndex={-1} aria-hidden="true" className="block">
            {image}
          </Link>
        ) : (
          <div className="cursor-not-allowed opacity-80">{image}</div>
        )}

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {item.status === 'Coming Soon' && <ProductBadge label="Coming Soon" variant="sale" />}
          {item.status === 'Sold Out' && <ProductBadge label="Sold Out" variant="muted" />}
          {hasSale && isActive && <ProductBadge label="Sale" variant="new" />}
          {item.isNew && isActive && <ProductBadge label="New" variant="sale" />}
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name} from wishlist`}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-lift transition-colors hover:bg-danger hover:text-white"
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex flex-1 flex-col px-0.5">
        {item.brand ? <p className="truncate text-xs font-medium text-ink/50">{item.brand}</p> : null}
        <h3 className="mt-0.5 line-clamp-2 text-[14.5px] font-semibold leading-snug text-ink">
          {isActive ? (
            <Link href={`/products/${item.slug}`} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
              {item.name}
            </Link>
          ) : (
            item.name
          )}
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="price font-display text-[17px] font-bold">{formatPrice(hasSale ? item.salePrice : item.price)}</span>
          {hasSale ? <span className="price text-[13px] text-ink/45 line-through">{formatPrice(item.price)}</span> : null}
        </div>
        <button
          type="button"
          onClick={handleMoveToCart}
          disabled={!isActive || moving}
          aria-busy={moving || undefined}
          className="btn btn-outline btn-sm btn-block mt-3"
        >
          {item.status === 'Coming Soon' ? (
            'Coming Soon'
          ) : item.status === 'Sold Out' ? (
            'Sold Out'
          ) : (
            <>
              <ShoppingBag size={15} aria-hidden="true" /> {moving ? 'Moving…' : 'Move to Bag'}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
