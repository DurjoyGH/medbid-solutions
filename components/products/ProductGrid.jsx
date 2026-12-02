// components/products/ProductGrid.jsx
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';
import EmptyState from '@/components/ui/EmptyState';

// The quick-view dialog (and its cart logic) only loads when first opened.
const ProductQuickView = dynamic(() => import('./ProductQuickView'), { ssr: false });

const GRIDS = {
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6',
  4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
  3: 'grid-cols-2 md:grid-cols-3',
};

export default function ProductGrid({ products, columns = 4, emptyState, priorityCount = 0, tone }) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  if (!products.length) {
    return (
      emptyState || (
        <EmptyState
          icon={PackageSearch}
          title="No products match"
          description="No products match the selected filters. Try adjusting your selection."
        />
      )
    );
  }

  return (
    <>
      <ul className={`grid gap-x-4 gap-y-9 sm:gap-x-5 ${GRIDS[columns] || GRIDS[4]}`}>
        {products.map((product, i) => (
          <li key={product._id ?? product.id}>
            <ProductCard product={product} onQuickView={setQuickViewProduct} priority={i < priorityCount} tone={tone} />
          </li>
        ))}
      </ul>

      {quickViewProduct ? <ProductQuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} /> : null}
    </>
  );
}
