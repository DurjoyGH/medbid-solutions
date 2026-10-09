// components/products/single/AddToCartSection.jsx
import { useState } from 'react';
import { toast } from 'sonner';
import useCart from '@/hooks/useCart';
import WishlistButton from './WishlistButton';

export default function AddToCartSection({ product, selection }) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const totalQuantity = product.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0;
  const isOutOfStock = totalQuantity === 0 || product.status === "Sold Out";
  const isComingSoon = product.status === "Coming Soon";
  const isDisabled = isOutOfStock || isComingSoon || isAdding;

  const handleAddToCart = async () => {
    if (selection.hasSizes && !selection.selectedSize) {
      toast.error('Please select a size.');
      return;
    }

    if (selection.hasColors && !selection.selectedColor) {
      toast.error('Please select a color.');
      return;
    }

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
    } catch (error) {
      toast.error('Failed to add to bag. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isDisabled}
          className="flex-1 bg-black py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isComingSoon ? 'Coming Soon' : isOutOfStock ? 'Sold Out' : isAdding ? 'Adding...' : 'Add To Bag'}
        </button>

        <WishlistButton productId={product._id || product.id} />
      </div>
    </div>
  );
}