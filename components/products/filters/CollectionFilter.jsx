// components/products/filters/CollectionFilter.jsx

import { useMemo } from 'react';

export default function CollectionFilter({ products, selectedCollections, onToggleCollection }) {
  const collections = useMemo(() => {
    const map = new Map();

    products.forEach((product) => {
      const col = product.collection;
      if (!col) return;

      const slug = col.slug ?? col;
      const name = col.name ?? col;

      if (!map.has(slug)) {
        map.set(slug, { slug, name });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  if (collections.length === 0) return null;

  return (
    <div className="space-y-2.5">
      {collections.map((collection) => {
        const isChecked = selectedCollections.includes(collection.slug);

        return (
          <label key={collection.slug} className="flex items-center gap-2.5 text-sm text-black">
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => onToggleCollection(collection.slug)}
              className="h-3.5 w-3.5 accent-black"
            />
            {collection.name}
          </label>
        );
      })}
    </div>
  );
}