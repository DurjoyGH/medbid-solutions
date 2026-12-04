// components/layout/Layout.jsx
import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import AnnouncementBar from './AnnouncementBar';
import PageScrollbar from './PageScrollbar';

/** Smooth scrolling is progressive: loaded after hydration, skipped for reduced motion and touch. */
function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    let lenis;
    let rafId;
    let cancelled = false;
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      const raf = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);
}

// Room kept under the footer on a phone, so a bar fixed to the bottom of the screen
// never covers the last lines of a page.
const SPACE = {
  tabs: 'h-[calc(5.5rem+env(safe-area-inset-bottom))]',
  buy: 'h-[calc(4.75rem+env(safe-area-inset-bottom))]',
  tabsAndTotal: 'h-[calc(10.5rem+env(safe-area-inset-bottom))]',
};

/** `phoneBar`: what is fixed to the bottom on a phone: "tabs", "buy" (a product page), "tabsAndTotal" (the bag) or "none" (sign-in pages). */
export default function Layout({ children, mainClassName = '', phoneBar = 'tabs' }) {
  useSmoothScroll();

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-white text-ink">
      <a
        href="#main"
        className="sr-only z-[100] rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Navbar tabBar={phoneBar !== 'buy' && phoneBar !== 'none'} />
      <main id="main" tabIndex={-1} className={`flex-1 outline-none ${mainClassName}`}>
        {children}
      </main>
      <Footer />
      {SPACE[phoneBar] ? <div aria-hidden="true" className={`shrink-0 bg-ink md:hidden ${SPACE[phoneBar]}`} /> : null}
      <PageScrollbar />
    </div>
  );
}
