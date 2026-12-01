// components/home/NewArrivals/NewArrivalsSection.jsx
import SectionHeader from '@/components/ui/SectionHeader';
import ProductGrid from '@/components/products/ProductGrid';

export default function NewArrivalsSection({ heading, products }) {
  if (!products || products.length === 0) return null;
  return (
    <section aria-labelledby="new-arrivals-heading" className="pb-8 pt-6 sm:pb-10 sm:pt-8">
      <div className="container-page">
        <SectionHeader title={<span id="new-arrivals-heading">{heading.title}</span>} description={heading.description} href="/shop?sort=newest" />
        <div className="mt-8 sm:mt-10">
          <ProductGrid products={products} columns={6} />
        </div>
      </div>
    </section>
  );
}
