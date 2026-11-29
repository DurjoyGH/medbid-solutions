// components/products/single/ProductGallery.jsx — on a wide screen the photo and
// its thumbnails fit in the window together; on a phone the thumbnails sit below.
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import ProductThumbnail from './ProductThumbnail';
import ProductImageZoom from './ProductImageZoom';
import useProductGallery from '@/hooks/useProductGallery';

// Full-screen viewer only loads when first opened.
const ProductLightbox = dynamic(() => import('./ProductLightbox'), { ssr: false });

// The window height minus the announcement bar, header and breadcrumb.
const STAGE_HEIGHT = 'lg:h-[clamp(22rem,calc(100svh-14rem),40rem)]';

const arrow = 'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lift transition-transform hover:scale-105';

export default function ProductGallery({ images = [], alt }) {
  const { activeIndex, goTo, next, prev, onTouchStart, onTouchEnd } = useProductGallery(images);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxLoaded, setLightboxLoaded] = useState(false);

  useEffect(() => {
    if (isLightboxOpen || images.length < 2) return undefined;
    const handleKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [next, prev, isLightboxOpen, images.length]);

  const openLightbox = () => {
    setLightboxLoaded(true);
    setIsLightboxOpen(true);
  };

  if (!images.length) {
    return (
      <div className={`flex aspect-square w-full items-center justify-center rounded-2xl bg-mist text-ink/30 lg:aspect-auto ${STAGE_HEIGHT}`}>
        <ImageOff size={40} strokeWidth={1.4} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 lg:sticky lg:top-24">
      <div className={`flex min-w-0 flex-col gap-3 lg:flex-row-reverse ${STAGE_HEIGHT}`}>
        <div
          className="relative aspect-square max-h-[56svh] w-full min-w-0 overflow-hidden rounded-2xl bg-mist lg:aspect-auto lg:h-full lg:max-h-none lg:flex-1"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div key={images[activeIndex]} className="gallery-fade absolute inset-0">
            <ProductImageZoom src={images[activeIndex]} alt={alt} onClick={openLightbox} priority={activeIndex === 0} />
          </div>

          {images.length > 1 && (
            <>
              <button type="button" onClick={prev} aria-label="Previous image" className={`${arrow} left-3`}>
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <button type="button" onClick={next} aria-label="Next image" className={`${arrow} right-3`}>
                <ChevronRight size={19} aria-hidden="true" />
              </button>
              <p className="tabular absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink" aria-live="polite">
                {activeIndex + 1} / {images.length}
              </p>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="no-scrollbar flex shrink-0 gap-2.5 overflow-x-auto p-1 lg:-m-1 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
            {images.map((image, index) => (
              <ProductThumbnail key={`${image}-${index}`} src={image} alt={`Show image ${index + 1} of ${images.length}`} isActive={index === activeIndex} onClick={() => goTo(index)} />
            ))}
          </div>
        )}
      </div>

      {lightboxLoaded ? (
        <ProductLightbox images={images} activeIndex={activeIndex} alt={alt} isOpen={isLightboxOpen} onClose={() => setIsLightboxOpen(false)} onNext={next} onPrev={prev} />
      ) : null}

      <style jsx>{`
        .gallery-fade {
          animation: gallery-fade 280ms ease-out;
        }
        @keyframes gallery-fade {
          from {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
