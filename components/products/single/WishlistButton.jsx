// components/products/single/WishlistButton.jsx
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';
import useWishlist from '@/hooks/useWishlist';
import { actionError } from '@/utils/actionError';

export default function WishlistButton({ productId }) {
  const { isWishlisted, toggle, isSignedIn } = useWishlist();
  const [isLoading, setIsLoading] = useState(false);
  const wishlisted = isWishlisted(productId);

  const handleToggle = async () => {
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
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={wishlisted}
      data-product-id={productId}
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:opacity-60 ${
        wishlisted ? 'border-ink bg-signal/20 text-ink' : 'border-ink/20 text-ink hover:border-ink'
      }`}
    >
      <Heart size={19} strokeWidth={1.75} aria-hidden="true" className={wishlisted ? 'fill-signal' : ''} />
    </button>
  );
}
