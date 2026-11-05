import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductThumbnail from './ProductThumbnail';
import ProductImageZoom from './ProductImageZoom';
import ProductLightbox from './ProductLightbox';
import useProductGallery from '@/hooks/useProductGallery';

export default function ProductGallery({ images = [], alt }) {
  const { activeIndex, goTo, next, prev, onTouchStart, onTouchEnd } = useProductGallery(images);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    if (isLightboxOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') prev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [next, prev, isLightboxOpen]);

  return (
    <div className="w-full">
      <div
        className="relative aspect-square w-full max-w-full sm:max-h-[400px] md:max-h-[450px] lg:max-h-[480px] overflow-hidden border border-[#272930]/20 bg-white mx-auto"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={images[activeIndex]}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="absolute inset-0 p-2 sm:p-3 md:p-4 lg:p-5 flex items-center justify-center"
          >
            <ProductImageZoom 
              src={images[activeIndex]} 
              alt={alt} 
              onClick={() => setIsLightboxOpen(true)}
            />
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-2 sm:left-3 top-1/2 z-10 flex h-8 w-8 sm:h-9 sm:w-9 -translate-y-1/2 items-center justify-center border border-[#272930]/25 bg-white/90 text-[#272930] transition hover:bg-white"
            >
              <ChevronLeft size={18} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-2 sm:right-3 top-1/2 z-10 flex h-8 w-8 sm:h-9 sm:w-9 -translate-y-1/2 items-center justify-center border border-[#272930]/25 bg-white/90 text-[#272930] transition hover:bg-white"
            >
              <ChevronRight size={18} strokeWidth={1.75} />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 sm:mt-4 flex gap-2 sm:gap-3 overflow-x-auto pb-1 theme-scrollbar">
          {images.map((image, index) => (
            <ProductThumbnail
              key={`${image}-${index}`}
              src={image}
              alt={`${alt} thumbnail ${index + 1}`}
              isActive={index === activeIndex}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      )}

      <ProductLightbox 
        images={images}
        activeIndex={activeIndex}
        alt={alt}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        onNext={next}
        onPrev={prev}
      />
    </div>
  );
}