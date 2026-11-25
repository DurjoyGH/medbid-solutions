// components/home/BestSellers/BestSellersSection.jsx
import SectionHeader from '@/components/ui/SectionHeader';
import ProductGrid from '@/components/products/ProductGrid';

export default function BestSellersSection({ products }) {
  if (!products || products.length === 0) return null;
  return (
    <section aria-labelledby="best-sellers-heading" className="bg-mist py-16 sm:py-20">
      <div className="container-page">
        <SectionHeader title={<span id="best-sellers-heading">Best Selling Products</span>} description="Customer favorites, ranked by orders." href="/shop?sort=best-selling" />
        <div className="mt-8 sm:mt-10">
          <ProductGrid products={products} columns={6} />
        </div>
      </div>
    </section>
  );
}
