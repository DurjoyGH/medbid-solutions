// components/products/filters/CategoryFilter.jsx
import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import CheckRow from './CheckRow';

export default function CategoryFilter({ products, selectedCategories, selectedTypes, onToggleCategory, onToggleType }) {
  const categories = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      // Top level is rootCategory ('category' in URL state); leaf is product.category ('type').
      const rootCat = product.rootCategory;
      if (!rootCat) return;
      const slug = rootCat.slug ?? rootCat;
      const name = rootCat.name ?? rootCat;
      if (!map.has(slug)) map.set(slug, { id: slug, label: name, types: new Set() });
      if (product.category?.name) map.get(slug).types.add(product.category.name);
    });
    return Array.from(map.values()).map((c) => ({ ...c, types: Array.from(c.types).sort() }));
  }, [products]);

  const [expanded, setExpanded] = useState(() => new Set());
  const toggleExpanded = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  if (categories.length === 0) return <p className="px-1 text-sm text-ink/50">No categories available.</p>;

  return (
    <div className="space-y-0.5">
      {categories.map((category) => {
        const isExpanded = expanded.has(category.id) || category.types.some((t) => selectedTypes.includes(t));
        return (
          <div key={category.id}>
            <div className="flex items-center">
              <div className="min-w-0 flex-1">
                <CheckRow checked={selectedCategories.includes(category.id)} onChange={() => onToggleCategory(category.id)}>
                  {category.label}
                </CheckRow>
              </div>
              {category.types.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleExpanded(category.id)}
                  aria-expanded={isExpanded}
                  aria-label={`${isExpanded ? 'Hide' : 'Show'} ${category.label} types`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink/50 hover:bg-mist hover:text-ink"
                >
                  <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
            {isExpanded && category.types.length > 0 && (
              <div className="mb-1 ml-3 space-y-0.5 border-l-2 border-signal pl-2">
                {category.types.map((type) => (
                  <CheckRow key={type} muted checked={selectedTypes.includes(type)} onChange={() => onToggleType(type)}>
                    {type}
                  </CheckRow>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
