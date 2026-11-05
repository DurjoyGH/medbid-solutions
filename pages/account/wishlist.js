import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import AccountLayout from '@/components/account/AccountLayout';
import WishlistCard from '@/components/wishlist/WishlistCard';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import LoadingState from '@/components/ui/LoadingState';

export default function AccountWishlistPage() {
  const { data: session, status } = useSession();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/login';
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
      }).catch(err => {
        setIsLoading(false);
      });
    }
  }, [session, status]);

  const handleRemove = async (id) => {
    try {
      await axios.post('/api/wishlist', { productId: id });
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  if (isLoading) return <AccountLayout><LoadingState text="Loading wishlist…" className="py-10" /></AccountLayout>;

  return (
     <>
     <Head>
      <meta name="robots" content="noindex, nofollow" />
     </Head>
    <AccountLayout>
      <div className="space-y-6">
        <div className="flex flex-col items-start gap-4 border-b border-[#272930]/20 pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <div>
            <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">Wishlist</h1>
            {items.length > 0 && (
              <p className="mt-1 text-sm text-black/60">{items.length} items saved</p>
            )}
          </div>
          <Link
            href="/shop"
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/60 underline transition hover:text-black"
          >
            Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-[#272930]/20">
            <Heart size={40} strokeWidth={1} className="text-black/25" />
            <h2 className="mt-5 font-['Archivo'] font-extrabold uppercase text-xl text-black">Your wishlist is empty</h2>
            <p className="mt-2 text-sm text-black/60">Save what catches your eye and find it here whenever you&apos;re ready.</p>
            <Link
              href="/shop"
              className="mt-6 bg-black px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <WishlistCard key={item.id} item={item} onRemove={handleRemove} />
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
   </>
  );
}