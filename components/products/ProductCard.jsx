// components/products/ProductCard.jsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Heart } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import axios from 'axios';
import ProductImage from './ProductImage';
import ProductBadge from './ProductBadge';
import ProductColorSelector from './ProductColorSelector';

export default function ProductCard({ product, onQuickView }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (session && product) {
      axios.get('/api/wishlist').then((res) => {
        if (res.data?.items?.some((item) => (item._id || item) === (product._id || product.id))) {
          setIsWishlisted(true);
        }
      }).catch(() => {});
    }
  }, [session, product]);

  const hasSale = Boolean(product.salePrice);
  const totalQuantity = product.sizes ? product.sizes.reduce((acc, s) => acc + (s.quantity || 0), 0) : null;
  const isSoldOut = product.status === 'Sold Out' || totalQuantity === 0;

  const handleToggleWishlist = async () => {
    if (!session) {
      toast.error('Please log in to save items to your wishlist.');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post('/api/wishlist', { productId: product._id || product.id });
      setIsWishlisted((prev) => !prev);
      toast.success(isWishlisted ? 'Removed from wishlist.' : 'Added to wishlist.');
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (error) {
      toast.error('Failed to update wishlist.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductClick = (e) => {
    if (product.status !== 'Active') return;
    e.preventDefault();
    router.push(`/products/${product.slug}`);
  };

  return (
    <div className="product-card group relative flex flex-col h-full">
      <div className="relative">
        {product.status === 'Active' ? (
          <Link href={`/products/${product.slug}`} className="block" onClick={handleProductClick}>
            <ProductImage images={product.images} alt={product.name} />
          </Link>
        ) : (
          <div className="block cursor-not-allowed">
            <ProductImage images={product.images} alt={product.name} />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.status === 'Coming Soon' && <ProductBadge label="Coming Soon" variant="sale" />}
          {isSoldOut && product.status !== 'Coming Soon' && <ProductBadge label="Sold Out" variant="sale" />}
          {hasSale && product.status === 'Active' && !isSoldOut && <ProductBadge label="Sale" variant="new" />}
          {product.isNew && product.status === 'Active' && !isSoldOut && <ProductBadge label="New" variant="new" />}
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={isLoading}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-[#272930]/25 bg-white/90 transition ${isWishlisted ? 'text-[#272930]' : 'text-[#272930] hover:bg-white'} ${isLoading ? 'opacity-50' : ''}`}
        >
          <Heart size={15} strokeWidth={1.75} fill={isWishlisted ? '#FFD400' : 'none'} />
        </button>

        <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:block">
          {product.status === 'Coming Soon' ? (
             <button type="button" disabled className="w-full bg-[#272930]/70 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white cursor-not-allowed">Coming Soon</button>
          ) : isSoldOut ? (
             <button type="button" disabled className="w-full bg-[#272930]/70 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white cursor-not-allowed">Sold Out</button>
          ) : (
             <button type="button" onClick={() => onQuickView?.(product)} className="w-full bg-[#272930] py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930]">Quick View</button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-black/50">
          {product.brand?.name ?? product.brand ?? ''}
        </p>
        {product.status === 'Active' ? (
          <Link
            href={`/products/${product.slug}`}
            className="font-['Archivo'] font-bold text-base text-black"
            onClick={handleProductClick}
          >
            {product.name}
          </Link>
        ) : (
          <span className="font-['Archivo'] font-bold text-base text-black cursor-not-allowed">
            {product.name}
          </span>
        )}

        <div className="flex items-center gap-2 text-sm font-mono">
          {hasSale ? (
            <>
              <span className="text-black/40 line-through">
                ৳{product.price.toLocaleString()}
              </span>
              <span className="font-bold text-black">৳{product.salePrice.toLocaleString()}</span>
            </>
          ) : (
            <span className="font-bold text-black">৳{product.price.toLocaleString()}</span>
          )}
        </div>

        <div className="mt-1">
          <ProductColorSelector
            colors={product.colors}
            selectedColor={selectedColor}
            onSelect={setSelectedColor}
          />
        </div>
      </div>
    </div>
  );
}