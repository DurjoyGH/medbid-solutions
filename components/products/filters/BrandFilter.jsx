// components/products/filters/BrandFilter.jsx
import { useMemo, useState } from 'react';
import CheckRow from './CheckRow';

const INITIAL_VISIBLE = 8;

export default function BrandFilter({ products, selectedBrands, onToggleBrand }) {
  const [showAll, setShowAll] = useState(false);
  const brands = useMemo(() => {
    const brandMap = new Map();
    products.forEach((product) => {
      if (product.brand?.slug && product.brand?.name) {
        brandMap.set(product.brand.slug, { id: product.brand.slug, name: product.brand.name });
      }
    });
    return Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  if (brands.length === 0) return <p className="px-1 text-sm text-ink/50">No brands available.</p>;
  const visible = showAll ? brands : brands.slice(0, INITIAL_VISIBLE);

  return (
    <div>
      <div className="space-y-0.5">
        {visible.map((brand) => (
          <CheckRow key={brand.id} checked={selectedBrands.includes(brand.id)} onChange={() => onToggleBrand(brand.id)}>
            {brand.name}
          </CheckRow>
        ))}
      </div>
      {brands.length > INITIAL_VISIBLE ? (
        <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 px-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
          {showAll ? 'Show fewer' : `Show all ${brands.length}`}
        </button>
      ) : null}
    </div>
  );
}
