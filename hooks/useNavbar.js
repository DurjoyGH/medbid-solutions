import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function useNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const openMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(true);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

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

  const [navData, setNavData] = useState({ categories: [], brands: [] });

  useEffect(() => {
    fetch('/api/nav/menu')
      .then((res) => res.json())
      .then((data) => setNavData(data))
      .catch((err) => console.error('Failed to load nav data', err));
  }, []);

  return { isMobileMenuOpen, toggleMobileMenu, openMobileMenu, closeMobileMenu, navData };
}
