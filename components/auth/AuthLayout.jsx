import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Footer from '@/components/layout/Footer';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />

      <Navbar />

      <main className="flex items-center justify-center px-6 py-16 md:py-24 pt-32">
        <div className="w-full max-w-lg bg-white px-8 py-12 border-2 border-[#FFD400] md:px-12">
          {children}
        </div>
      </main>

      <ReadIntoSection />
      <Footer />
    </div>
  );
}