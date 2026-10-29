// components/products/filters/BrandFilter.jsx
import { useMemo } from 'react';
export default function BrandFilter({ products, selectedBrands, onToggleBrand }) {
  const brands = useMemo(() => {
    const brandMap = new Map();
    products.forEach((product) => {
      if (product.brand && product.brand.slug && product.brand.name) {
        brandMap.set(product.brand.slug, {
          id: product.brand.slug,
          name: product.brand.name
        });
      }
    });

    return Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name));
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
              className="h-3.5 w-3.5 accent-[#272930]"
            />
            {brand.name}
          </label>
        );
      })}
    </div>
  );
}
