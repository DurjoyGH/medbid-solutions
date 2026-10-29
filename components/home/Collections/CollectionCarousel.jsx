import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import CollectionCard from './CollectionCard';
import CarouselArrow from '../shared/CarouselArrow';
import useCarousel from '@/hooks/useCarousel';

export default function CollectionCarousel({ items }) {
  const { emblaRef, scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  });

  return (
    <div className="relative">
      <div className="block">
        <CarouselArrow
          direction="prev"
          onClick={scrollPrev}
          disabled={!canScrollPrev}
          className="absolute left-2 top-[190px] z-20 -translate-y-1/2 md:left-8 md:top-[240px] lg:left-12"
        />
        <CarouselArrow
          direction="next"
          onClick={scrollNext}
          disabled={!canScrollNext}
          className="absolute right-2 top-[190px] z-20 -translate-y-1/2 md:right-8 md:top-[240px] lg:right-12"
        />
      </div>

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-6 px-6 lg:px-10 items-stretch">
          {items.map((item, idx) => (
            <CollectionCard key={item._id || item.id || idx} title={item.title} image={item.image} href={item.href} />
          ))}
          <div className="flex w-[120px] flex-shrink-0 items-start justify-center pt-[158px] md:w-[160px] md:pt-[208px]">
            <Link
              href="/shop"
              className="group flex h-16 w-16 items-center justify-center border border-[#272930]/25 text-[#272930] transition hover:bg-[#272930] hover:text-[#FFD400] hover:border-[#272930]"
              aria-label="View All Collections"
            >
              <ChevronRight size={28} strokeWidth={1.75} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}