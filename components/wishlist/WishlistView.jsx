// components/wishlist/WishlistView.jsx — shared by /wishlist and /account/wishlist.
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import WishlistCard from './WishlistCard';
import EmptyState from '@/components/ui/EmptyState';
import ProductGrid from '@/components/products/ProductGrid';
import { Skeleton, SkeletonRegion } from '@/components/ui/Skeleton';
import useWishlist from '@/hooks/useWishlist';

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

// Suggestions under the list, so the page is never mostly blank.
function Suggestions({ exclude, columns }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios
      .get('/api/products?sort=best-selling&limit=24')
      .then((res) => setProducts(res.data?.products || []))
      .catch(() => {});
  }, []);

  const shown = products.filter((p) => !exclude.has(String(p._id))).slice(0, columns);
  if (!shown.length) return null;

  return (
    <section aria-labelledby="wishlist-suggestions" className="mt-14 border-t border-ink/10 pt-10">
      <h2 id="wishlist-suggestions" className="mb-6 font-display text-xl font-extrabold tracking-tight">
        You may also like
      </h2>
      <ProductGrid products={shown} columns={columns} />
    </section>
  );
}

export default function WishlistView({ columns = 6, onUnauthenticated, onCount }) {
  // Changes when a heart is toggled, e.g. on a suggested product.
  const { itemCount } = useWishlist();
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
  }, [session?.user?.id, status, itemCount]);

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
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl sm:h-40" />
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

  return (
    <>
      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save what catches your eye and find it here whenever you're ready."
          action={{ label: 'Explore the Catalog', href: '/shop' }}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <WishlistCard item={item} onRemove={handleRemove} />
            </li>
          ))}
        </ul>
      )}
      <Suggestions exclude={new Set(items.map((i) => String(i.id)))} columns={columns} />
    </>
  );
}
