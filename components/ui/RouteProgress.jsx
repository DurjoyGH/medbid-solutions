// components/ui/RouteProgress.jsx
// Route-transition feedback for the Pages Router. getServerSideProps pages
// block navigation until data arrives, so we show (1) an immediate top
// progress bar and (2) after a short delay, a skeleton shaped like the
// destination page — never for fast/cached transitions.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import {
  AccountSkeleton,
  ArticleSkeleton,
  BagSkeleton,
  CatalogSkeleton,
  CheckoutSkeleton,
  HomeSkeleton,
  ProductDetailSkeleton,
} from './Skeleton';
import { hasCheckoutAccess } from '@/lib/client/checkoutAccess';

const SKELETON_DELAY_MS = 150;

function skeletonFor(url) {
  const path = url.split(/[?#]/)[0];
  if (path === '/') return HomeSkeleton;
  if (path.startsWith('/products/')) return ProductDetailSkeleton;
  if (path.startsWith('/shop') || path.startsWith('/search')) return CatalogSkeleton;
  if (path.startsWith('/bag') || path.startsWith('/wishlist')) return BagSkeleton;
  if (path.startsWith('/checkout')) return hasCheckoutAccess() ? CheckoutSkeleton : null;
  if (path.startsWith('/account')) return AccountSkeleton;
  if (path.startsWith('/admin') || path.startsWith('/auth') || path.startsWith('/invoice')) return null;
  return ArticleSkeleton;
}

export default function RouteProgress() {
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [Overlay, setOverlay] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    const start = (url, { shallow } = {}) => {
      if (shallow) return;
      const from = window.location.pathname;
      const to = url.split(/[?#]/)[0];
      // Admin keeps its own in-page skeletons; same-path query changes are instant.
      if (to.startsWith('/admin') || from.startsWith('/admin')) return;
      if (to === from) return;

      setActive(true);
      clearTimeout(timer.current);
      const Next = skeletonFor(url);
      if (Next) {
        timer.current = setTimeout(() => setOverlay(() => Next), SKELETON_DELAY_MS);
      }
    };
    const done = () => {
      clearTimeout(timer.current);
      setActive(false);
      setOverlay(null);
    };

    router.events.on('routeChangeStart', start);
    router.events.on('routeChangeComplete', done);
    router.events.on('routeChangeError', done);
    return () => {
      clearTimeout(timer.current);
      router.events.off('routeChangeStart', start);
      router.events.off('routeChangeComplete', done);
      router.events.off('routeChangeError', done);
    };
  }, [router.events]);

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px] overflow-hidden transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className={`h-full bg-signal ${active ? 'route-progress-run' : ''}`} />
      </div>
      {Overlay ? (
        <div className="fixed inset-x-0 bottom-0 top-0 z-40 overflow-hidden bg-white pt-[100px]">
          <Overlay />
        </div>
      ) : null}
      <style jsx>{`
        .route-progress-run {
          width: 100%;
          transform-origin: left;
          animation: route-progress 8s cubic-bezier(0.1, 0.7, 0.2, 1) forwards;
        }
        @keyframes route-progress {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(0.92);
          }
        }
      `}</style>
    </>
  );
}
