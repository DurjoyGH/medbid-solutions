// components/products/filters/BrandFilter.jsx
import { useMemo } from 'react';
import { brands as brandDirectory } from '@/data/home/brandsData';

export default function BrandFilter({ products, selectedBrands, onToggleBrand }) {
  const brands = useMemo(() => {
    const present = new Set();
    products.forEach((product) => {
      const slug = product.brand?.slug ?? product.brand;
      if (slug) present.add(slug);
    });

    return brandDirectory.filter((b) => present.has(b.id));
  }, [products]);

  if (brands.length === 0) return null;

  return (
    <div className="space-y-2.5">
      {brands.map((brand) => {
        const isChecked = selectedBrands.includes(brand.id);

        return (
          <label key={brand.id} className="flex items-center gap-2.5 text-sm text-black">
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => onToggleBrand(brand.id)}
              className="h-3.5 w-3.5 accent-black"
            />
            {brand.name}
          </label>
        );
      })}
    </div>
  );
}
