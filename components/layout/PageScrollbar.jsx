// components/layout/PageScrollbar.jsx — the storefront's scrollbar, drawn over
// the page. A browser scrollbar reserves its own column, which shows as a white
// strip beside full-width sections. The page still scrolls natively (wheel,
// keyboard, anchors); only the bar itself is replaced, and it can be dragged.
// Touch screens already float their scrollbars, so nothing changes there.
import { useEffect, useRef } from 'react';

const MIN_THUMB = 40;

export default function PageScrollbar() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    const thumb = ref.current;
    const root = document.documentElement;
    // The browser's own bar is hidden only once this one can take its place.
    root.classList.add('floating-scrollbar');

    const hidden = () => root.scrollHeight - window.innerHeight;
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = hidden();
      thumb.hidden = distance <= 1;
      if (thumb.hidden) return;
      const height = Math.max((window.innerHeight * window.innerHeight) / root.scrollHeight, MIN_THUMB);
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${(window.scrollY / distance) * (window.innerHeight - height)}px)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    let drag = null;
    const onDown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      drag = { pointer: e.clientY, scroll: window.scrollY };
      thumb.setPointerCapture(e.pointerId);
      thumb.dataset.dragging = 'true';
    };
    const onMove = (e) => {
      if (!drag) return;
      const track = window.innerHeight - thumb.offsetHeight;
      if (track > 0) window.scrollTo({ top: drag.scroll + ((e.clientY - drag.pointer) * hidden()) / track, behavior: 'instant' });
    };
    const onEnd = () => {
      drag = null;
      delete thumb.dataset.dragging;
    };

    // The page grows and shrinks as pictures and lists arrive.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    thumb.addEventListener('pointerdown', onDown);
    thumb.addEventListener('pointermove', onMove);
    thumb.addEventListener('lostpointercapture', onEnd);
    update();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      thumb.removeEventListener('pointerdown', onDown);
      thumb.removeEventListener('pointermove', onMove);
      thumb.removeEventListener('lostpointercapture', onEnd);
      root.classList.remove('floating-scrollbar');
    };
  }, []);

  // Hidden from screen readers: they scroll the page itself.
  return <div ref={ref} aria-hidden="true" className="page-scrollbar" hidden />;
}
