// components/products/ProductCard.jsx
import { useState } from 'react';
import Link from 'next/link';
import { Heart, Eye } from 'lucide-react';
import { toast } from 'sonner';
import ProductImage from './ProductImage';
import ProductBadge from './ProductBadge';
import ProductColorSelector from './ProductColorSelector';
import useWishlist from '@/hooks/useWishlist';
import { discountPercent, formatPrice } from '@/utils/format';
import { actionError } from '@/utils/actionError';

export default function ProductCard({ product, onQuickView, priority = false, tone }) {
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null);
  const [isLoading, setIsLoading] = useState(false);
  const { isWishlisted, toggle, isSignedIn } = useWishlist();

  const productId = product._id || product.id;
  const wishlisted = isWishlisted(productId);
  const isActive = product.status === 'Active';
  const hasSale = Boolean(product.salePrice);
  const totalQuantity = product.sizes ? product.sizes.reduce((acc, s) => acc + (s.quantity || 0), 0) : null;
  const isSoldOut = product.status === 'Sold Out' || totalQuantity === 0;
  const isComingSoon = product.status === 'Coming Soon';
  const brandName = product.brand?.name ?? product.brand ?? '';
  const off = hasSale ? discountPercent(product.price, product.salePrice) : 0;
  const href = `/products/${product.slug}`;
  const showNew = product.isNew && isActive && !isSoldOut;
  const showOff = hasSale && isActive && !isSoldOut;
  // With both, "New" keeps the left corner and the discount takes the right one.
  const offOnRight = showNew && showOff;
  const offBadge = showOff ? <ProductBadge label={off ? `−${off}%` : 'Sale'} variant="new" /> : null;

  const handleToggleWishlist = async () => {
    if (!isSignedIn) {
      toast.error('Please log in to save items to your wishlist.');
      return;
    }
    setIsLoading(true);
    try {
      const added = await toggle(productId);
      toast.success(added ? 'Added to wishlist.' : 'Removed from wishlist.');
    } catch (err) {
      toast.error(actionError(err, 'Failed to update wishlist.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        {isActive ? (
          <Link href={href} className="block rounded-xl" tabIndex={-1} aria-hidden="true">
            <ProductImage images={product.images} alt={product.name} priority={priority} tone={tone} />
          </Link>
        ) : (
          <div className="cursor-not-allowed opacity-80">
            <ProductImage images={product.images} alt={product.name} tone={tone} />
          </div>
        )}

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {isComingSoon && <ProductBadge label="Coming Soon" variant="sale" />}
          {isSoldOut && !isComingSoon && <ProductBadge label="Sold Out" variant="muted" />}
          {showNew && <ProductBadge label="New" variant="sale" />}
          {!offOnRight && offBadge}
        </div>
        {offOnRight && <div className="pointer-events-none absolute right-2.5 top-2.5 flex">{offBadge}</div>}

        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={isLoading}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wishlisted}
          // The heart moves below the discount when that sits in this corner.
          className={`absolute right-2 ${offOnRight ? 'top-11' : 'top-2'} flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-lift transition-[transform,opacity] hover:scale-105 disabled:opacity-60 ${
            wishlisted ? '' : 'sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100'
          }`}
        >
          <Heart size={18} strokeWidth={1.75} aria-hidden="true" className={wishlisted ? 'fill-signal text-ink' : ''} />
        </button>

        {onQuickView && isActive && !isSoldOut ? (
          <div className="absolute inset-x-2.5 bottom-2.5 hidden translate-y-2 opacity-0 transition-[transform,opacity] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 lg:block">
            <button type="button" onClick={() => onQuickView(product)} className="btn btn-primary btn-sm btn-block shadow-lift">
              <Eye size={15} aria-hidden="true" /> Quick View
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex flex-1 flex-col px-0.5">
        {brandName ? <p className="truncate text-xs font-medium text-ink/50">{brandName}</p> : null}
        <h3 className="mt-0.5 line-clamp-2 text-[14.5px] font-semibold leading-snug text-ink">
          {isActive ? (
            <Link href={href} className="rounded-sm decoration-signal decoration-2 underline-offset-4 hover:underline">
              {product.name}
            </Link>
          ) : (
            <span className="cursor-not-allowed">{product.name}</span>
          )}
        </h3>

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2">
          {hasSale ? (
            <>
              <span className="price font-display text-[17px] font-bold text-ink">{formatPrice(product.salePrice)}</span>
              <span className="price text-[13px] text-ink/45 line-through">{formatPrice(product.price)}</span>
            </>
          ) : (
            <span className="price font-display text-[17px] font-bold text-ink">{formatPrice(product.price)}</span>
          )}
        </div>

        {product.colors?.length ? (
          <div className="mt-2">
            <ProductColorSelector colors={product.colors} selectedColor={selectedColor} onSelect={setSelectedColor} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
