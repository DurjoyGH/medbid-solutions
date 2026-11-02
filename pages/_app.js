//pages/_app.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { SessionProvider } from "next-auth/react";
import Toaster from "@/components/ui/Toaster";
import LoadingState from "@/components/ui/LoadingState";
import "@/styles/globals.css";
import "@/styles/products/product-page.css";
import "@/styles/products/product-card.css";
import "@/styles/products/filters.css";

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loaderText, setLoaderText] = useState('Loading…');
  const getLayout = Component.getLayout || ((page) => page);

  useEffect(() => {
    const handleStart = (url, { shallow } = {}) => {
      if (shallow) return;
      // Do not show loader on any admin page or navigation to admin
      if (url.startsWith('/admin') || (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin'))) return;

      if (url.startsWith('/products/')) {
        setLoaderText('Loading details…');
      } else if (url.startsWith('/shop')) {
        setLoaderText('Loading shop…');
      } else if (url.startsWith('/bag')) {
        setLoaderText('Loading bag…');
      } else if (url.startsWith('/checkout')) {
        setLoaderText('Loading checkout…');
      } else if (url.startsWith('/wishlist')) {
        setLoaderText('Loading wishlist…');
      } else if (url.startsWith('/account')) {
        setLoaderText('Loading account…');
      } else if (url.startsWith('/search')) {
        setLoaderText('Searching…');
      } else {
        setLoaderText('Loading…');
      }
      setLoading(true);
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
      {loading && <LoadingState fullScreen text={loaderText} />}
      {getLayout(<Component {...pageProps} />)}
      <Toaster />
    </SessionProvider>
  );
}