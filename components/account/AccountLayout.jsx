import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';
import AccountSidebar from './AccountSidebar';

export default function AccountLayout({ children }) {
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />
      <Navbar />

      <main className="px-6 py-12 pt-32 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <nav className="mb-8 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-black/50">
            <Link href="/" className="transition hover:text-black">Home</Link>
            <span>›</span>
            <span className="text-black">My Account</span>
          </nav>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr] xl:grid-cols-[260px_1fr]">
            <AccountSidebar />
            <div className="min-w-0">{children}</div>
          </div>
        </div>
      </main>

      <ReadIntoSection />
      <Footer />
    </div>
  );
}