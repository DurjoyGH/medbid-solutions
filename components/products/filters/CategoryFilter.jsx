// components/products/filters/CategoryFilter.jsx

import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function CategoryFilter({
  products,
  selectedCategories,
  selectedTypes,
  onToggleCategory,
  onToggleType,
}) {
  const categories = useMemo(() => {
    const map = new Map();

    products.forEach((product) => {
      const cat = product.category;
      if (!cat) return;

      const slug = cat.slug ?? cat;
      const name = cat.name ?? cat;

      if (!map.has(slug)) {
        map.set(slug, { id: slug, label: name, types: new Set() });
      }

      if (product.type) {
        map.get(slug).types.add(product.type);
      }
    });

    return Array.from(map.values()).map((c) => ({
      ...c,
      types: Array.from(c.types).sort(),
    }));
  }, [products]);

  const [expanded, setExpanded] = useState(() => new Set());

  const toggleExpanded = (categoryId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  if (categories.length === 0) return null;

  return (
    <div className="space-y-3">
      {categories.map((category) => {
        const isChecked = selectedCategories.includes(category.id);
        const isExpanded = expanded.has(category.id);

        return (
          <div key={category.id}>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 text-sm text-black">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleCategory(category.id)}
                  className="h-3.5 w-3.5 accent-black"
                />
                {category.label}
              </label>

              {category.types.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleExpanded(category.id)}
                  aria-label={`Toggle ${category.label} types`}
                >
                  <ChevronDown
                    size={14}
                    strokeWidth={1.75}
                    className={`text-black/60 transition-transform ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}
            </div>

            {isExpanded && category.types.length > 0 && (
              <div className="ml-6 mt-2 space-y-2">
                {category.types.map((type) => (
                  <label key={type} className="flex items-center gap-2.5 text-sm text-black/70">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => onToggleType(type)}
                      className="h-3.5 w-3.5 accent-black"
                    />
                    {type}
                  </label>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}