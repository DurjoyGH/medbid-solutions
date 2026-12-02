// pages/bag/index.js
import Head from 'next/head';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { ListRowsSkeleton, Skeleton, SkeletonRegion } from '@/components/ui/Skeleton';
import BagItem from '@/components/bag/BagItem';
import BagSummary, { bagSubtotal } from '@/components/bag/BagSummary';
import ProductSuggestions from '@/components/products/ProductSuggestions';
import useCart from '@/hooks/useCart';
import { allowCheckout } from '@/lib/client/checkoutAccess';
import { formatPrice } from '@/utils/format';

const breadcrumbItems = [{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop' }, { label: 'My Bag' }];

// Guests and registered customers both get a working bag: useCart() handles
// guest (localStorage) vs. authenticated (/api/cart) carts transparently.
export default function BagPage() {
  const { items, isLoading, itemCount, updateQuantity, removeItem } = useCart();

  const handleQuantityChange = async (id, newQty) => {
    if (newQty < 1) return;
    try {
      await updateQuantity(id, newQty);
    } catch {
      toast.error('Failed to update quantity.');
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeItem(id);
      toast.success('Item removed from bag.');
    } catch {
      toast.error('Failed to remove item.');
    }
  };

  const showSkeleton = isLoading && items.length === 0;
  const isEmpty = !isLoading && items.length === 0;

  return (
    <>
      <Head>
        <title>My Bag | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Layout phoneBar={!showSkeleton && !isEmpty ? 'tabsAndTotal' : 'tabs'}>
        <div className="container-page pb-28 pt-6 sm:pt-8 max-md:pb-12 lg:pb-24">
          <PageHeader
            title="My Bag"
            breadcrumb={breadcrumbItems}
            meta={!showSkeleton && !isEmpty ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : null}
          />

          {showSkeleton ? (
            <SkeletonRegion label="Loading your bag…">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
                <ListRowsSkeleton rows={3} />
                <Skeleton className="h-80 rounded-xl" />
              </div>
            </SkeletonRegion>
          ) : isEmpty ? (
            <EmptyState
              icon={ShoppingBag}
              title="Your bag is empty"
              description="Looks like you haven't added anything yet. Browse our catalog to find what you need."
              action={{ label: 'Continue Shopping', href: '/shop' }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
              <ul className="divide-y divide-ink/10 border-y border-ink/10">
                {items.map((item) => (
                  <BagItem key={item.id} item={item} onQuantityChange={handleQuantityChange} onRemove={handleRemove} />
                ))}
              </ul>
              <div className="lg:sticky lg:top-24 lg:self-start">
                <BagSummary items={items} />
              </div>
            </div>
          )}

          <ProductSuggestions exclude={new Set(items.map((i) => String(i.productId)))} pending={showSkeleton} />
        </div>

        {!showSkeleton && !isEmpty ? (
          <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 backdrop-blur max-md:inset-x-3 max-md:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] max-md:mx-auto max-md:max-w-md max-md:rounded-2xl max-md:border max-md:!pb-0 max-md:shadow-pop lg:hidden">
            <div className="container-page flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-xs text-ink/55">Total</p>
                <p className="price font-display text-xl font-extrabold">{formatPrice(bagSubtotal(items))}</p>
              </div>
              <Link href="/checkout" onClick={allowCheckout} className="btn btn-primary btn-lg">
                Checkout
              </Link>
            </div>
          </div>
        ) : null}
      </Layout>
    </>
  );
}
