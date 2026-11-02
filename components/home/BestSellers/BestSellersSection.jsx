// components/home/BestSellers/BestSellersSection.jsx
import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';
import ProductGrid from '@/components/products/ProductGrid';

export default function BestSellersSection({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="bg-[#F5F5F5] px-6 py-20 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <SectionTitle eyebrow="Customer Favorites" title="Best Selling Products" />
          <SecondaryButton href="/shop?sort=best-selling">View All</SecondaryButton>
        </div>

        <div className="mt-10">
          <ProductGrid products={products} columns={6} />
        </div>
      </div>
    </section>
  );
}
