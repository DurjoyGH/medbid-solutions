// components/home/NewArrivals/NewArrivalsSection.jsx
import SectionHeader from '@/components/ui/SectionHeader';
import ProductGrid from '@/components/products/ProductGrid';

export default function NewArrivalsSection({ products }) {
  if (!products || products.length === 0) return null;
  return (
    <section aria-labelledby="new-arrivals-heading" className="py-16 sm:py-20">
      <div className="container-page">
        <SectionHeader title={<span id="new-arrivals-heading">New Arrivals</span>} description="Just landed in stock." href="/shop?sort=newest" />
        <div className="mt-8 sm:mt-10">
          <ProductGrid products={products} columns={6} />
        </div>
      </div>
    </section>
  );
}
