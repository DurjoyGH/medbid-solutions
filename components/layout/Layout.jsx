import { useEffect } from 'react';
import Lenis from 'lenis';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from './Navbar';
import Footer from './Footer';
import AnnouncementBar from './AnnouncementBar';

export default function Layout({ children }) {
  const router = useRouter();
  const isActive = router.pathname.startsWith('/auth');

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative w-full overflow-x-hidden min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />

      <Navbar />

      <main>{children}</main>

      <Footer />
    </div>
  );
}