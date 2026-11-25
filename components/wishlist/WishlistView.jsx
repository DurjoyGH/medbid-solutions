// components/wishlist/WishlistView.jsx — shared by /wishlist and /account/wishlist.
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import WishlistCard from './WishlistCard';
import EmptyState from '@/components/ui/EmptyState';
import { ProductCardSkeleton, SkeletonRegion } from '@/components/ui/Skeleton';

function toItem(product) {
  return {
    id: product._id,
    slug: product.slug,
    image: product.images?.[0] || '/placeholder.png',
    name: product.name,
    brand: product.brand?.name ?? product.brand ?? product.type ?? '',
    price: product.price,
    salePrice: product.salePrice,
    isNew: product.isNew,
    status: product.status,
    colors: product.colors || [],
    sizes: product.sizes || [],
  };
}

export default function WishlistView({ gridClass = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5', onUnauthenticated, onCount }) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      setIsLoading(false);
      onUnauthenticated?.();
      return;
    }
    if (!session) return;
    axios
      .get('/api/wishlist')
      .then((res) => setItems((res.data?.items || []).map(toItem)))
      .catch(() => {})
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, status]);

  useEffect(() => {
    onCount?.(isLoading ? null : items.length);
  }, [items.length, isLoading, onCount]);

  const handleRemove = async (id, { silent = false } = {}) => {
    try {
      await axios.post('/api/wishlist', { productId: id });
      setItems((prev) => prev.filter((item) => item.id !== id));
      window.dispatchEvent(new Event('wishlistUpdated'));
      if (!silent) toast.success('Item removed from wishlist.');
    } catch {
      toast.error('Failed to remove item.');
    }
  };

  if (isLoading) {
    return (
      <SkeletonRegion label="Loading wishlist…">
        <div className={`grid gap-x-4 gap-y-9 sm:gap-x-5 ${gridClass}`}>
          {Array.from({ length: 4 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </SkeletonRegion>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Please log in to view and save items to your wishlist."
        action={{ label: 'Log In', href: '/auth/login' }}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Save what catches your eye and find it here whenever you're ready."
        action={{ label: 'Explore the Catalog', href: '/shop' }}
      />
    );
  }

  return (
    <ul className={`grid gap-x-4 gap-y-9 sm:gap-x-5 ${gridClass}`}>
      {items.map((item) => (
        <li key={item.id}>
          <WishlistCard item={item} onRemove={handleRemove} />
        </li>
      ))}
    </ul>
  );
}
