// components/wishlist/WishlistCard.jsx
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import useCart from '@/hooks/useCart';

export default function WishlistCard({ item, onRemove }) {
  const { addItem } = useCart();
  const hasSale = Boolean(item.salePrice);

  const handleMoveToCart = async () => {
    const firstColor = item.colors?.[0] || '';
    const hasSizes = Array.isArray(item.sizes) && item.sizes.length > 0;
    const firstAvailableSize = item.sizes?.find((s) =>
      typeof s === 'string' ? true : s.quantity > 0
    );
    const sizeLabel = hasSizes
      ? (firstAvailableSize ? (typeof firstAvailableSize === 'string' ? firstAvailableSize : firstAvailableSize.size) : '')
      : 'No Size';

    if (hasSizes && !sizeLabel) {
      toast.error('This item is currently out of stock.');
      return;
    }

    try {
      await addItem({ productId: item.id, product: item, quantity: 1, size: sizeLabel, color: firstColor });
      toast.success(`${item.name} moved to bag.`);
      onRemove(item.id);
    } catch (error) {
      toast.error('Failed to move item to bag.');
    }
  };

  return (
    <div className="group flex flex-col">
      <div className="relative overflow-hidden border border-[#272930]/20 bg-[#F5F5F5]">
        {item.status === 'Active' ? (
          <Link href={`/products/${item.slug}`} className="block">
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>
        ) : (
          <div className="block cursor-not-allowed">
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {item.status === 'Coming Soon' && (
            <span className="bg-black px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-white">Coming Soon</span>
          )}
          {item.status === 'Sold Out' && (
            <span className="bg-[#272930] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-white">Sold Out</span>
          )}
          {hasSale && item.status === 'Active' && (
            <span className="bg-[#FFD400] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#272930] border border-[#272930]/30">
              Sale
            </span>
          )}
          {item.isNew && item.status === 'Active' && (
            <span className="bg-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#272930] border border-[#272930]/30">
              New
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label="Remove from wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-[#272930]/25 bg-white/90 text-[#272930] transition hover:bg-white"
        >
          <Heart size={15} strokeWidth={1.75} fill="#FFD400" />
        </button>

        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          {item.status === 'Coming Soon' ? (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-2 bg-[#272930]/70 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white cursor-not-allowed"
            >
              Coming Soon
            </button>
          ) : item.status === 'Sold Out' ? (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-2 bg-[#272930]/70 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : (
            <button
              type="button"
              onClick={handleMoveToCart}
              className="flex w-full items-center justify-center gap-2 bg-[#272930] py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930]"
            >
              <ShoppingBag size={13} strokeWidth={1.75} />
              Move to Bag
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-black/50">
          {item.brand}
        </p>
        {item.status === 'Active' ? (
          <Link
            href={`/products/${item.slug}`}
            className="font-['Archivo'] font-bold text-base text-black transition hover:text-[#B58900]"
          >
            {item.name}
          </Link>
        ) : (
          <span className="font-['Archivo'] font-bold text-base text-black cursor-not-allowed">
            {item.name}
          </span>
        )}

        <div className="flex items-center gap-2 text-sm font-mono">
          {hasSale ? (
            <>
              <span className="text-black/40 line-through">
                ৳{item.price.toLocaleString()}
              </span>
              <span className="font-bold text-black">৳{item.salePrice.toLocaleString()}</span>
            </>
          ) : (
            <span className="font-bold text-black">৳{item.price.toLocaleString()}</span>
          )}
        </div>
      </div>
    </div>
  );
}