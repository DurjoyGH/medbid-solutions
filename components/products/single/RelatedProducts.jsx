// components/products/single/RelatedProducts.jsx
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import ProductCard from '@/components/products/ProductCard';
import useCarousel from '@/hooks/useCarousel';

const ProductQuickView = dynamic(() => import('@/components/products/ProductQuickView'), { ssr: false });

const arrow =
  'flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-white text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-30';

export default function RelatedProducts({ products = [] }) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const { emblaRef, scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel({ align: 'start', containScroll: 'trimSnaps' });

  if (!products.length) return null;

  return (
    <section aria-labelledby="related-heading" className="border-t border-ink/10 bg-white pb-14 pt-6 sm:pb-16">
      <div className="container-page">
        <SectionHeader title={<span id="related-heading">Frequently Bought Together</span>}>
          <div className="flex items-center gap-2">
            <button type="button" onClick={scrollPrev} disabled={!canScrollPrev} aria-label="Previous products" className={arrow}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={scrollNext} disabled={!canScrollNext} aria-label="Next products" className={arrow}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </SectionHeader>

        <div ref={emblaRef} className="mt-8 overflow-hidden">
          <ul className="flex gap-4 sm:gap-5">
            {products.map((product) => (
              <li key={product._id ?? product.id} className="w-[46%] shrink-0 sm:w-[30%] md:w-[23%] xl:w-[18.5%]">
                <ProductCard product={product} onQuickView={setQuickViewProduct} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {quickViewProduct ? <ProductQuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} /> : null}
    </section>
  );
}
