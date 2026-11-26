// components/products/ProductSuggestions.jsx — "You may also like", used under
// the wishlist and the bag.
import { useEffect, useState } from 'react';
import axios from 'axios';
import ProductGrid from './ProductGrid';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';

/**
 * `exclude`: product ids the shopper already has here.
 * `pending`: true while the list above is loading, so `exclude` is not known yet.
 */
export default function ProductSuggestions({ exclude, pending = false, columns = 6 }) {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    axios
      .get('/api/products?sort=best-selling&limit=24')
      .then((res) => setProducts(res.data?.products || []))
      .catch(() => setProducts([]));
  }, []);

  const loading = pending || products === null;
  const shown = loading ? [] : products.filter((p) => !exclude.has(String(p._id))).slice(0, columns);
  if (!loading && !shown.length) return null;

  return (
    <section aria-labelledby="suggestions-heading" className="mt-14 border-t border-ink/10 pt-10">
      <h2 id="suggestions-heading" className="mb-6 font-display text-xl font-extrabold tracking-tight">
        You may also like
      </h2>
      {loading ? <ProductGridSkeleton count={columns} columns={columns} /> : <ProductGrid products={shown} columns={columns} />}
    </section>
  );
}
