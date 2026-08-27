import { useCallback, useRef, useState } from 'react';

export default function useProductGallery(images = []) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(null);

  const goTo = useCallback(
    (index) => {
      if (!images.length) return;
      setActiveIndex(((index % images.length) + images.length) % images.length);
    },
    [images.length]
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  const onTouchStart = useCallback((event) => {
    touchStartX.current = event.touches[0].clientX;
  }, []);

  const onTouchEnd = useCallback(
    (event) => {
      if (touchStartX.current === null) return;
      const delta = event.changedTouches[0].clientX - touchStartX.current;

      if (delta > 50) prev();
      else if (delta < -50) next();

      touchStartX.current = null;
    },
    [next, prev]
  );

  return { activeIndex, goTo, next, prev, onTouchStart, onTouchEnd };
}
