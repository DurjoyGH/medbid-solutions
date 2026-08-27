import { useState } from 'react';
import ProductCard from './ProductCard';
import ProductQuickView from './ProductQuickView';

export default function ProductGrid({ products }) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  if (!products.length) {
    return (
      <div className="flex min-h-[300px] items-center justify-center border-2 border-dashed border-black/20 text-center">
        <p className="font-mono text-sm text-black/60">
          No products match the selected filters. Try adjusting your selection.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id ?? product.id} product={product} onQuickView={setQuickViewProduct} />
        ))}
      </div>

      <ProductQuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
}