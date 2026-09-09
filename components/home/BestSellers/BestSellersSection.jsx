// components/home/BestSellers/BestSellersSection.jsx
import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';
import ProductGrid from '@/components/products/ProductGrid';

export default function BestSellersSection({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="bg-white px-6 py-20 lg:px-10 border-b-2 border-black">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-4 px-6 sm:flex-row sm:items-baseline sm:justify-between lg:px-10">
        <SectionTitle eyebrow="Customer Favorites" title="Best Selling Products" />
        <SecondaryButton href="/shop?sort=best-selling">View All</SecondaryButton>
      </div>

      <div className="mx-auto mt-10 max-w-[1440px]">
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
