// pages/wishlist/index.js
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useState as useReactState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';
import WishlistCard from '@/components/wishlist/WishlistCard';
import LoadingState from '@/components/ui/LoadingState';

const breadcrumbItems = [
  { label: 'Home', href: '/' },
  { label: 'My Wishlist' },
];

// NOTE (FR-007): Wishlist stays authenticated-only, per SRS ("Actors:
// Registered Customer", "Preconditions: Customer is authenticated") — unlike
// the Bag, this page is correct to gate on login.
export default function WishlistPage() {
  const { data: session, status } = useSession();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      setIsLoading(false);
      return;
    }
    if (session) {
      axios.get('/api/wishlist').then(res => {
        const fetchedItems = (res.data?.items || []).map(product => ({
          id: product._id,
          slug: product.slug,
          image: product.images?.[0] || '/placeholder.png',
          name: product.name,
          brand: product.brand?.name ?? product.brand ?? product.type ?? '',
          price: product.price,
          salePrice: product.salePrice,
          isNew: product.isNew,
          status: product.status,
          colors: product.colors || [],
          sizes: product.sizes || [],
        }));
        setItems(fetchedItems);
        setIsLoading(false);
      }).catch(() => {
        setIsLoading(false);
      });
    }
  }, [session, status]);

  const handleRemove = async (id) => {
    try {
      await axios.post('/api/wishlist', { productId: id });
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success('Item removed from wishlist.');
    } catch (error) {
      toast.error('Failed to remove item.');
    }
  };

  const isEmpty = items.length === 0;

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

          {isLoading ? (
            <LoadingState text="Loading wishlist…" className="py-24" />
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-[#272930]/20 mt-10">
              <Heart size={48} strokeWidth={1} className="text-black/25" />
              <h2 className="mt-6 font-['Archivo'] font-extrabold uppercase text-2xl text-black">
                Your wishlist is empty
              </h2>
              <p className="mt-3 max-w-sm text-sm text-black/60">
                {status === 'unauthenticated' ? 'Please log in to view and save items to your wishlist.' : 'Save what catches your eye and find it here whenever you\'re ready.'}
              </p>
              <Link
                href={status === 'unauthenticated' ? '/auth/login' : '/shop'}
                className="mt-8 bg-black px-10 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black"
              >
                {status === 'unauthenticated' ? 'Log In' : 'Explore the Catalog'}
              </Link>
            </div>
          ) : (
            <div className="mt-10">
              <div className="flex flex-col items-start gap-3 border-b border-[#272930]/20 pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
                <p className="text-sm text-black/60 font-mono">
                  {items.length} {items.length === 1 ? 'item' : 'items'} saved
                </p>
                <Link
                  href="/shop"
                  className="text-[11px] font-bold uppercase tracking-[0.1em] text-black/60 underline transition hover:text-black"
                >
                  Continue Shopping
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {items.map((item) => (
                  <WishlistCard key={item.id} item={item} onRemove={handleRemove} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
    </>
  );
}