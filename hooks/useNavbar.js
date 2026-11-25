import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { loadNavMenu } from '@/lib/client/siteData';

export default function useNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [navData, setNavData] = useState({ categories: [], brands: [] });
  const router = useRouter();

  const toggleMobileMenu = useCallback(() => setIsMobileMenuOpen((prev) => !prev), []);
  const openMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  useEffect(() => {
    router.events.on('routeChangeStart', closeMobileMenu);
    return () => router.events.off('routeChangeStart', closeMobileMenu);
  }, [router.events, closeMobileMenu]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    let alive = true;
    loadNavMenu().then((data) => alive && data && setNavData(data));
    return () => {
      alive = false;
    };
  }, []);

  return { isMobileMenuOpen, toggleMobileMenu, openMobileMenu, closeMobileMenu, navData };
}
