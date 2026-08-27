import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ProductBreadcrumb from './ProductBreadcrumb';

export default function SingleProductLayout({ breadcrumbItems = [], children, relatedProducts }) {
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />

      <Navbar />

      <main className="px-6 py-10 pt-32 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <ProductBreadcrumb items={breadcrumbItems} />
          <div className="mt-8">{children}</div>
        </div>
      </main>

      {relatedProducts}

      <ReadIntoSection />
      <Footer />
    </div>
  );
}