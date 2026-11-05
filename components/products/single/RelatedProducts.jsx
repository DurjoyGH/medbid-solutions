import { useState } from 'react';
import SectionTitle from '@/components/home/shared/SectionTitle';
import CarouselArrow from '@/components/home/shared/CarouselArrow';
import ProductCard from '@/components/products/ProductCard';
import ProductQuickView from '@/components/products/ProductQuickView';
import useCarousel from '@/hooks/useCarousel';

export default function RelatedProducts({ products = [] }) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const { emblaRef, scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  });

  if (!products.length) return null;

  return (
    <section className="border-t border-[#272930]/20 px-4 sm:px-6 py-12 sm:py-16 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col items-start gap-3 sm:gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <SectionTitle eyebrow="Frequently Bought Together" />
          <div className="flex items-center gap-2">
            <CarouselArrow direction="prev" onClick={scrollPrev} disabled={!canScrollPrev} />
            <CarouselArrow direction="next" onClick={scrollNext} disabled={!canScrollNext} />
          </div>
        </div>

        <div className="mt-6 sm:mt-8">
          <div ref={emblaRef} className="overflow-hidden">
            <div className="flex gap-4 sm:gap-5 md:gap-6 pb-4 sm:pb-6 items-stretch">
            {products.map((product) => (
              <div key={product._id ?? product.id} className="w-[180px] sm:w-[220px] md:w-[260px] flex-shrink-0 flex">
                <div className="w-full h-full">
                  <ProductCard product={product} onQuickView={setQuickViewProduct} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>

      <ProductQuickView 
        product={quickViewProduct} 
        onClose={() => setQuickViewProduct(null)} 
      />
    </section>
  );
}