// components/products/single/AddToCartSection.jsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import { ShoppingBag, Zap } from 'lucide-react';
import useCart from '@/hooks/useCart';
import { actionError } from '@/utils/actionError';
import { formatPrice } from '@/utils/format';
import { allowCheckout } from '@/lib/client/checkoutAccess';
import Button from '@/components/ui/Button';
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

  const add = () =>
    addItem({
      productId: product._id || product.id,
      product,
      quantity: selection.quantity || 1,
      size: selection.selectedSize || 'No Size',
      color: selection.selectedColor || '',
    });

  const handleAddToCart = async () => {
    if (!validate()) return;
    setIsAdding(true);
    try {
      await add();
      toast.success(`${product.name} added to your bag.`);
    } catch (err) {
      toast.error(actionError(err, 'Failed to add to bag. Please try again.'));
    } finally {
      setIsAdding(false);
    }
  };

  // The bar at the bottom of a phone screen may be far from the size and colour buttons.
  const showOptions = () => {
    const missing = selection.hasSizes && !selection.selectedSize ? 'size' : 'color';
    document.querySelector(`[data-option="${missing}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleBuyNow = async () => {
    if (!validate()) return showOptions();
    setIsBuying(true);
    try {
      await add();
      allowCheckout();
      router.push('/checkout');
    } catch (err) {
      toast.error(actionError(err, 'Something went wrong. Please try again.'));
      setIsBuying(false);
    }
  };

  const statusLabel = isComingSoon ? 'Coming Soon' : isOutOfStock ? 'Sold Out' : null;

  return (
    // On a phone the pieces sit in the grid of the row above: Buy Now beside the quantity, then
    // Add to Bag and the wishlist heart side by side. From "sm" up it is one row, as before.
    <div className="contents sm:flex sm:w-full sm:min-w-0 sm:flex-1 sm:items-center sm:gap-2.5">
      <Button variant="signal" size="lg" className="min-w-0 flex-1 px-3 max-sm:w-full sm:px-5" onClick={handleBuyNow} disabled={isDisabled} loading={isBuying}>
        {!isBuying && !statusLabel ? <Zap size={17} aria-hidden="true" /> : null}
        {isBuying ? 'Please wait…' : statusLabel || 'Buy Now'}
      </Button>
      <div className="col-span-2 flex items-center gap-2.5 sm:contents">
        <Button variant="primary" size="lg" className="min-w-0 flex-1 px-3 sm:px-5" onClick={handleAddToCart} disabled={isDisabled} loading={isAdding}>
          {!isAdding && !statusLabel ? <ShoppingBag size={17} aria-hidden="true" /> : null}
          {isAdding ? 'Adding…' : statusLabel || 'Add to Bag'}
        </Button>
        <WishlistButton productId={product._id || product.id} />
      </div>

      {/* Phones: the price and Buy Now stay at the bottom of the screen while the page scrolls. */}
      <div role="region" aria-label="Buy this product" className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white shadow-[0_-10px_28px_-16px_rgb(39_41_48/0.35)] md:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-4 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
          <p className="min-w-0 shrink-0 leading-tight">
            <span className="price block font-display text-xl font-extrabold text-ink">{formatPrice(product.salePrice || product.price)}</span>
            {product.salePrice ? <span className="price block text-[13px] text-ink/45 line-through">{formatPrice(product.price)}</span> : null}
          </p>
          <Button variant="signal" size="lg" className="min-w-0 flex-1" onClick={handleBuyNow} disabled={isDisabled} loading={isBuying}>
            {!isBuying && !statusLabel ? <Zap size={17} aria-hidden="true" /> : null}
            {isBuying ? 'Please wait…' : statusLabel || 'Buy Now'}
          </Button>
        </div>
      </div>
    </div>
  );
}
