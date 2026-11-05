import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ProductBreadcrumb from './ProductBreadcrumb';

export default function SingleProductLayout({ breadcrumbItems = [], children, relatedProducts }) {
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />

      <Navbar />

      <main className="px-4 sm:px-6 py-6 sm:py-10 pt-24 sm:pt-28 lg:pt-32 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <ProductBreadcrumb items={breadcrumbItems} />
          <div className="mt-6 sm:mt-8">{children}</div>
        </div>
      </main>

      {relatedProducts}

      <Footer />
    </div>
  );
}