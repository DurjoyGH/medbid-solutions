// components/home/BestSellers/BestSellersSection.jsx
import SectionHeader from '@/components/ui/SectionHeader';
import ProductGrid from '@/components/products/ProductGrid';

export default function BestSellersSection({ heading, products }) {
  if (!products || products.length === 0) return null;
  return (
    <section aria-labelledby="best-sellers-heading" className="bg-mist pb-8 pt-6 sm:pb-10 sm:pt-8">
      <div className="container-page">
        <SectionHeader title={<span id="best-sellers-heading">{heading.title}</span>} description={heading.description} href="/shop?sort=best-selling" />
        <div className="mt-8 sm:mt-10">
          <ProductGrid products={products} columns={6} tone="white" />
        </div>
      </div>
    </section>
  );
}
