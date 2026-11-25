import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function ProductLightbox({ 
  images, 
  activeIndex, 
  alt, 
  isOpen, 
  onClose, 
  onNext, 
  onPrev 
}) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  
  const startPanRef = useRef({ x: 0, y: 0 });
  const panStartCoords = useRef({ x: 0, y: 0 });
  const hasMovedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      setIsZoomed(false);
      setPan({ x: 0, y: 0 });
    }
  }, [isOpen]);

  useEffect(() => {
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
  }, [activeIndex]);

  const toggleZoom = (e) => {
    e.stopPropagation();
    if (isZoomed) {
      setIsZoomed(false);
      setPan({ x: 0, y: 0 });
    } else {
      setIsZoomed(true);
    }
  };

  const handlePointerDown = (e) => {
    if (!isZoomed) return;
    setIsDragging(true);
    hasMovedRef.current = false;
    panStartCoords.current = { x: e.clientX, y: e.clientY };
    startPanRef.current = {
      x: e.clientX - pan.x,
      y: e.clientY - pan.y
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isZoomed || !isDragging) return;
    if (Math.abs(e.clientX - panStartCoords.current.x) > 5 || Math.abs(e.clientY - panStartCoords.current.y) > 5) {
      hasMovedRef.current = true;
    }
    setPan({
      x: e.clientX - startPanRef.current.x,
      y: e.clientY - startPanRef.current.y
    });
  };

  const handlePointerUp = (e) => {
    if (!isZoomed) return;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    if (!hasMovedRef.current) {
      toggleZoom(e);
    }
  };

  const handleContainerClick = (e) => {
    if (!isZoomed) {
      toggleZoom(e);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && !isZoomed) onNext();
      if (e.key === 'ArrowLeft' && !isZoomed) onPrev();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, onNext, onPrev, isZoomed]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} — image ${activeIndex + 1} of ${images.length}`}
          data-lenis-prevent="true"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink/95 overscroll-contain"
        >
          <p className="tabular absolute left-5 top-6 z-50 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white sm:left-6">
            {activeIndex + 1} / {images.length}
          </p>
          <div className="absolute right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
            <button
              type="button"
              onClick={toggleZoom}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-signal hover:text-ink"
              aria-label={isZoomed ? "Zoom out" : "Zoom in"}
            >
              {isZoomed ? <ZoomOut size={22} strokeWidth={1.75} /> : <ZoomIn size={22} strokeWidth={1.75} />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-signal hover:text-ink"
              aria-label="Close"
            >
              <X size={22} strokeWidth={1.75} />
            </button>
          </div>

          {!isZoomed && images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onPrev(); }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-signal hover:text-ink sm:left-6"
              >
                <ChevronLeft size={24} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onNext(); }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-signal hover:text-ink sm:right-6"
              >
                <ChevronRight size={24} strokeWidth={1.75} />
              </button>
            </>
          )}

          <div
            className={`relative h-full w-full p-4 lg:p-12 ${
              isZoomed 
                ? isDragging ? 'cursor-grabbing' : 'cursor-grab' 
                : 'cursor-zoom-in'
            }`}
            onClick={handleContainerClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-4 lg:inset-12"
              >
                <Image
                  src={images[activeIndex]}
                  alt={alt}
                  fill
                  quality={100}
                  className={`object-contain transition-transform ease-out ${isDragging ? 'duration-0' : 'duration-300'}`}
                  style={{
                    transform: isZoomed ? `translate(${pan.x}px, ${pan.y}px) scale(4)` : 'translate(0px, 0px) scale(1)',
                    pointerEvents: 'none'
                  }}
                  draggable={false}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}