import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import axios from 'axios';

export default function WishlistButton({ productId }) {
  const { data: session } = useSession();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (session) {
      axios.get('/api/wishlist').then((res) => {
        if (res.data?.items?.some((item) => (item._id || item) === productId)) {
          setIsWishlisted(true);
        }
      }).catch(() => {});
    }
  }, [session, productId]);

  const handleToggle = async () => {
    if (!session) {
      toast.error('Please log in to save items to your wishlist.');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post('/api/wishlist', { productId });
      setIsWishlisted((prev) => !prev);
      toast.success(isWishlisted ? 'Removed from wishlist.' : 'Added to wishlist.');
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (error) {
      toast.error('Failed to update wishlist.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      data-product-id={productId}
      className={`flex h-[36px] w-[36px] sm:h-[38px] sm:w-[38px] flex-shrink-0 items-center justify-center border transition ${isWishlisted ? 'border-[#272930] text-[#272930]' : 'border-[#272930]/30 text-[#272930] hover:border-[#272930]'}`}
    >
      <Heart size={16} strokeWidth={1.75} fill={isWishlisted ? '#FFD400' : 'none'} className={isLoading ? 'opacity-50' : ''} />
    </button>
  );
}