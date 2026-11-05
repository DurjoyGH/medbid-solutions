// components/products/single/AddToCartSection.jsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import useCart from '@/hooks/useCart';
import WishlistButton from './WishlistButton';

export default function AddToCartSection({ product, selection }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  const totalQuantity = product.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0;
  const isOutOfStock = totalQuantity === 0 || product.status === 'Sold Out';
  const isComingSoon = product.status === 'Coming Soon';
  const isDisabled = isOutOfStock || isComingSoon || isAdding || isBuying;

  /* Shared validation */
  const validate = () => {
    if (selection.hasSizes && !selection.selectedSize) {
      toast.error('Please select a size.');
      return false;
    }
    if (selection.hasColors && !selection.selectedColor) {
      toast.error('Please select a color.');
      return false;
    }
    return true;
  };

  /* Add to Bag */
  const handleAddToCart = async () => {
    if (!validate()) return;
    setIsAdding(true);
    try {
      await addItem({
        productId: product._id || product.id,
        product,
        quantity: selection.quantity || 1,
        size: selection.selectedSize || 'No Size',
        color: selection.selectedColor || '',
      });
      toast.success(`${product.name} added to your bag.`);
    } catch {
      toast.error('Failed to add to bag. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  /* Buy Now — add to cart then go straight to checkout */
  const handleBuyNow = async () => {
    if (!validate()) return;
    setIsBuying(true);
    try {
      await addItem({
        productId: product._id || product.id,
        product,
        quantity: selection.quantity || 1,
        size: selection.selectedSize || 'No Size',
        color: selection.selectedColor || '',
      });
      router.push('/checkout');
    } catch {
      toast.error('Something went wrong. Please try again.');
      setIsBuying(false);
    }
  };

  const statusLabel = isComingSoon ? 'Coming Soon' : isOutOfStock ? 'Sold Out' : null;

  return (
    <div className="flex flex-1 items-center gap-2 sm:gap-2.5 min-w-0">
      {/* Buy Now — primary yellow CTA */}
      <button
        type="button"
        onClick={handleBuyNow}
        disabled={isDisabled}
        className="flex-1 bg-[#FFD400] h-[36px] sm:h-[38px] px-3 sm:px-4 flex items-center justify-center text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] text-[#272930] transition hover:bg-[#e6be00] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
      >
        {isBuying ? 'Please wait…' : statusLabel || 'Buy Now'}
      </button>

      {/* Add to Bag — secondary dark CTA */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isDisabled}
        className="flex-1 border border-[#272930] bg-[#272930] h-[36px] sm:h-[38px] px-3 sm:px-4 flex items-center justify-center text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-transparent hover:text-[#272930] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
      >
        {isAdding ? 'Adding…' : statusLabel || 'Add to Bag'}
      </button>

      <WishlistButton productId={product._id || product.id} />
    </div>
  );
}
