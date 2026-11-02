//pages/_app.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { SessionProvider } from "next-auth/react";
import Toaster from "@/components/ui/Toaster";
import "@/styles/globals.css";
import "@/styles/products/product-page.css";
import "@/styles/products/product-card.css";
import "@/styles/products/filters.css";

function PageLoader({ loading }) {
  if (!loading) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">
      <div className="flex gap-1.5 mb-4">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#FFD400] animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/50">Loading details…</p>
    </div>
  );
}

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const getLayout = Component.getLayout || ((page) => page);

  useEffect(() => {
    const handleStart = (url) => {
      // Only show loader when navigating to product pages
      if (url.startsWith('/products/')) setLoading(true);
    };
    const handleComplete = () => setLoading(false);
    const handleError = () => setLoading(false);

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleError);
    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleError);
    };
  }, [router]);

  return (
    <SessionProvider session={session}>
      <PageLoader loading={loading} />
      {getLayout(<Component {...pageProps} />)}
      <Toaster />
    </SessionProvider>
  );
}