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
      document.body.style.overflow = 'unset';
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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 overflow-hidden"
        >
          <div className="absolute right-6 top-6 z-50 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleZoom}
              className="flex h-12 w-12 items-center justify-center border-2 border-[#FFD400] bg-black text-[#FFD400] transition hover:bg-[#FFD400] hover:text-black"
              aria-label={isZoomed ? "Zoom out" : "Zoom in"}
            >
              {isZoomed ? <ZoomOut size={22} strokeWidth={1.75} /> : <ZoomIn size={22} strokeWidth={1.75} />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-12 w-12 items-center justify-center border-2 border-[#FFD400] bg-black text-[#FFD400] transition hover:bg-[#FFD400] hover:text-black"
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
                className="absolute left-6 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center border-2 border-[#FFD400] bg-black text-[#FFD400] transition hover:bg-[#FFD400] hover:text-black"
              >
                <ChevronLeft size={24} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onNext(); }}
                className="absolute right-6 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center border-2 border-[#FFD400] bg-black text-[#FFD400] transition hover:bg-[#FFD400] hover:text-black"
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