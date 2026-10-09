// pages/bag/index.js
import Head from 'next/head';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';
import BagItem from '@/components/bag/BagItem';
import BagSummary from '@/components/bag/BagSummary';
import useCart from '@/hooks/useCart';

const breadcrumbItems = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'My Bag' },
];

// NOTE (FR-006): Guests and registered customers both get a working bag now
// — useCart() transparently handles guest (localStorage) vs. authenticated
// (/api/cart) carts, so this page no longer needs to gate on session status.
export default function BagPage() {
  const { items, isLoading, updateQuantity, removeItem } = useCart();

  const handleQuantityChange = async (id, newQty) => {
    if (newQty < 1) return;
    try {
      await updateQuantity(id, newQty);
    } catch (error) {
      toast.error('Failed to update quantity.');
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeItem(id);
      toast.success('Item removed from bag.');
    } catch (error) {
      toast.error('Failed to remove item.');
    }
  };

  const isEmpty = !isLoading && items.length === 0;

  return (
    <>
    <Head>
     <meta name="robots" content="noindex, nofollow" />
    </Head>
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />
      <Navbar />

      <main className="px-6 pt-32 pb-12 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <ProductBreadcrumb items={breadcrumbItems} />

          <div className="mt-10">
            {isLoading && items.length === 0 ? (
              <p className="py-24 text-center text-sm text-black/60">Loading your bag…</p>
            ) : isEmpty ? (
              <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-black/20">
                <ShoppingBag size={48} strokeWidth={1} className="text-black/25" />
                <h2 className="mt-6 font-['Archivo'] font-extrabold uppercase text-2xl text-black">
                  Your bag is empty
                </h2>
                <p className="mt-3 max-w-sm text-sm text-black/60">
                  Looks like you haven&apos;t added anything yet. Browse our catalog to find what you need.
                </p>
                <Link
                  href="/shop"
                  className="mt-8 bg-black px-10 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px]">
                <div>
                  <div className="hidden grid-cols-[1fr_auto] items-center border-b-2 border-black pb-4 sm:grid">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/60">
                      Product
                    </p>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/60">
                      Total
                    </p>
                  </div>

                  <div>
                    {items.map((item) => (
                      <BagItem
                        key={item.id}
                        item={item}
                        onQuantityChange={handleQuantityChange}
                        onRemove={handleRemove}
                      />
                    ))}
                  </div>
                </div>

                <div className="lg:sticky lg:top-6 lg:self-start">
                  <BagSummary items={items} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <ReadIntoSection />
      <Footer />
    </div>
    </>
  );
}