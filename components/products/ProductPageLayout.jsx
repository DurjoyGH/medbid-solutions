import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

export default function ProductPageLayout({ title, breadcrumb, resultCount, children }) {
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />

      <Navbar />



      <main className="px-6 pt-32 pb-12 lg:px-10">{children}</main>

      <ReadIntoSection />
      <Footer />
    </div>
  );
}