// components/home/Collections/CollectionSection.jsx
import { useMemo, useState } from 'react';
import { PackageSearch } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import ProductGrid from '@/components/products/ProductGrid';
import EmptyState from '@/components/ui/EmptyState';

export default function CollectionSection({ categoryData }) {
  const { categorySlug = 'medical-equipment', subcategories = [], products = [] } = categoryData || {};
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('all');

  const counts = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(p.categoryId, (map.get(p.categoryId) || 0) + 1));
    return map;
  }, [products]);

  if (!products || products.length === 0) return null;

  const filteredProducts = selectedSubcategoryId === 'all' ? products : products.filter((p) => p.categoryId === selectedSubcategoryId);
  const displayedProducts = filteredProducts.slice(0, 6);
  const activeSubcategory = subcategories.find((s) => s.id === selectedSubcategoryId);
  const viewAllHref = selectedSubcategoryId === 'all' ? `/shop?category=${categorySlug}` : `/shop?type=${encodeURIComponent(activeSubcategory?.name || '')}`;
  const availableSubcategories = subcategories.filter((s) => (counts.get(s.id) || 0) > 0);

  const chip = (active) =>
    `inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
      active ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink/75 hover:border-ink hover:text-ink'
    }`;

  return (
    <section aria-labelledby="category-heading" className="py-16 sm:py-20">
      <div className="container-page">
        <SectionHeader title={<span id="category-heading">Choose Your Category</span>} description="Browse by equipment type." href={viewAllHref} />

        {availableSubcategories.length > 0 && (
          <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <button type="button" aria-pressed={selectedSubcategoryId === 'all'} onClick={() => setSelectedSubcategoryId('all')} className={chip(selectedSubcategoryId === 'all')}>
              All Categories <span className="tabular text-xs opacity-60">{products.length}</span>
            </button>
            {availableSubcategories.map((sub) => (
              <button key={sub.id} type="button" aria-pressed={selectedSubcategoryId === sub.id} onClick={() => setSelectedSubcategoryId(sub.id)} className={chip(selectedSubcategoryId === sub.id)}>
                {sub.name} <span className="tabular text-xs opacity-60">{counts.get(sub.id)}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-8">
          <ProductGrid
            products={displayedProducts}
            columns={6}
            emptyState={
              <EmptyState
                icon={PackageSearch}
                title="No products found in this category."
                action={{ label: 'View All Products', onClick: () => setSelectedSubcategoryId('all') }}
              />
            }
          />
        </div>
      </div>
    </section>
  );
}
