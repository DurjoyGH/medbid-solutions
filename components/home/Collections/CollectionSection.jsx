// components/home/Collections/CollectionSection.jsx
import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import SecondaryButton from '../shared/SecondaryButton';
import ProductCard from '@/components/products/ProductCard';
import ProductQuickView from '@/components/products/ProductQuickView';

export default function CollectionSection({ categoryData }) {
  const {
    categoryName = 'Medical Equipment',
    categorySlug = 'medical-equipment',
    subcategories = [],
    products = [],
  } = categoryData || {};

  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('all');
  const [isOpen, setIsOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!products || products.length === 0) return null;

  // Filter products by subcategory
  const filteredProducts = selectedSubcategoryId === 'all'
    ? products
    : products.filter((p) => p.categoryId === selectedSubcategoryId);

  // Max 6 products
  const displayedProducts = filteredProducts.slice(0, 6);

  // Determine active subcategory object
  const activeSubcategory = subcategories.find((s) => s.id === selectedSubcategoryId);

  // View All href
  const viewAllHref = selectedSubcategoryId === 'all'
    ? `/shop?category=${categorySlug}`
    : `/shop?type=${encodeURIComponent(activeSubcategory?.name || '')}`;

  // Count per subcategory for display in dropdown
  const getSubcategoryCount = (id) => {
    return products.filter((p) => p.categoryId === id).length;
  };

  // Only list subcategories that actually have products, plus any that exist
  const availableSubcategories = subcategories.filter((s) => getSubcategoryCount(s.id) > 0);

  // Responsive grid class that gracefully manages layout if fewer than 6 products
  const getGridClass = (count) => {
    switch (count) {
      case 1:
        return 'grid grid-cols-1 max-w-sm mx-auto gap-6';
      case 2:
        return 'grid grid-cols-1 sm:grid-cols-2 max-w-xl mx-auto gap-6';
      case 3:
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto gap-6';
      case 4:
        return 'grid grid-cols-2 gap-4 gap-y-8 sm:grid-cols-2 md:grid-cols-4';
      case 5:
        return 'grid grid-cols-2 gap-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5';
      default:
        return 'grid grid-cols-2 gap-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6';
    }
  };

  return (
    <section className="bg-white px-6 py-20 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#B58900]">
              Shop By Category
            </span>
            <h2 className="mt-1 font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
              Choose Your Category
            </h2>
          </div>

          {/* Right Controls: Subcategory Dropdown on Left of View All */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 self-start sm:self-auto">
            {availableSubcategories.length > 0 && (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  className="flex items-center gap-2 border border-[#272930]/30 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[#272930] transition hover:border-[#272930] focus:outline-none"
                  aria-label="Select Category"
                >
                  <span className="font-extrabold text-[#272930] max-w-[170px] truncate sm:max-w-none">
                    {activeSubcategory ? activeSubcategory.name : 'All Categories'}
                  </span>
                  <ChevronDown
                    size={14}
                    strokeWidth={2}
                    className={`text-black/60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute right-0 top-full mt-1.5 z-40 min-w-[240px] border border-[#272930]/30 bg-white shadow-xl py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSubcategoryId('all');
                        setIsOpen(false);
                      }}
                      className={`flex items-center justify-between w-full px-4 py-2.5 text-left text-xs uppercase tracking-[0.1em] transition-colors ${
                        selectedSubcategoryId === 'all'
                          ? 'bg-black text-[#FFD400] font-bold'
                          : 'text-black hover:bg-black hover:text-[#FFD400]'
                      }`}
                    >
                      <span>All Categories</span>
                      <span className="text-[10px] font-mono opacity-70">({products.length})</span>
                    </button>
                    {availableSubcategories.map((sub) => {
                      const count = getSubcategoryCount(sub.id);
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setSelectedSubcategoryId(sub.id);
                            setIsOpen(false);
                          }}
                          className={`flex items-center justify-between w-full px-4 py-2.5 text-left text-xs uppercase tracking-[0.1em] transition-colors ${
                            selectedSubcategoryId === sub.id
                              ? 'bg-black text-[#FFD400] font-bold'
                              : 'text-black hover:bg-black hover:text-[#FFD400]'
                          }`}
                        >
                          <span className="truncate pr-2">{sub.name}</span>
                          <span className="text-[10px] font-mono opacity-70">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* View All Button */}
            <SecondaryButton href={viewAllHref}>View All</SecondaryButton>
          </div>
        </div>

        {/* Products Grid */}
        <div className="mt-10">
          {displayedProducts.length > 0 ? (
            <div className={getGridClass(displayedProducts.length)}>
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product.id || product._id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[220px] flex-col items-center justify-center border-2 border-dashed border-black/20 p-8 text-center">
              <p className="font-mono text-sm text-black/60">
                No products found in this category.
              </p>
              <button
                type="button"
                onClick={() => setSelectedSubcategoryId('all')}
                className="mt-4 bg-black px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#FFD400] hover:text-black"
              >
                View All Products
              </button>
            </div>
          )}
        </div>

        {/* Quick View Modal */}
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      </div>
    </section>
  );
}