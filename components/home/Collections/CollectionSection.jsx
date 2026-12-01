// components/home/Collections/CollectionSection.jsx
import { useState } from 'react';
import { PackageSearch } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import ProductGrid from '@/components/products/ProductGrid';
import EmptyState from '@/components/ui/EmptyState';

export default function CollectionSection({ heading, shelf }) {
  const { rootSlug, subcategories, total, allIds, products } = shelf;
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('all');

  if (!products.length) return null;

  // The page carries just the first products of each tab; the counts are of all.
  const filteredProducts = selectedSubcategoryId === 'all' ? products.filter((p) => allIds.includes(p.id)) : products.filter((p) => p.categoryId === selectedSubcategoryId);
  const displayedProducts = filteredProducts.slice(0, 6);
  const activeSubcategory = subcategories.find((s) => s.id === selectedSubcategoryId);
  const viewAllHref = selectedSubcategoryId === 'all' ? `/shop?category=${rootSlug}` : `/shop?type=${encodeURIComponent(activeSubcategory?.name || '')}`;

  const chip = (active) =>
    `inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
      active ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink/75 hover:border-ink hover:text-ink'
    }`;

  return (
    <section aria-labelledby="category-heading" className="pb-8 pt-6 sm:pb-10 sm:pt-8">
      <div className="container-page">
        <SectionHeader title={<span id="category-heading">{heading.title}</span>} description={heading.description} href={viewAllHref} />

        {subcategories.length > 0 && (
          <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <button type="button" aria-pressed={selectedSubcategoryId === 'all'} onClick={() => setSelectedSubcategoryId('all')} className={chip(selectedSubcategoryId === 'all')}>
              All Categories <span className="tabular text-xs opacity-60">{total}</span>
            </button>
            {subcategories.map((sub) => (
              <button key={sub.id} type="button" aria-pressed={selectedSubcategoryId === sub.id} onClick={() => setSelectedSubcategoryId(sub.id)} className={chip(selectedSubcategoryId === sub.id)}>
                {sub.name} <span className="tabular text-xs opacity-60">{sub.count}</span>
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
