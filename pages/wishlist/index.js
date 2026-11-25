// pages/wishlist/index.js
// Wishlist stays authenticated-only (SRS FR-007); guests see a login prompt.
import Head from 'next/head';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import WishlistView from '@/components/wishlist/WishlistView';

const breadcrumbItems = [{ label: 'Home', href: '/' }, { label: 'My Wishlist' }];

export default function WishlistPage() {
  const [count, setCount] = useState(null);
  const onCount = useCallback((n) => setCount(n), []);

  return (
    <>
      <Head>
        <title>My Wishlist | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Layout>
        <div className="container-page pb-20 pt-6 sm:pt-8">
          <PageHeader
            title="My Wishlist"
            breadcrumb={breadcrumbItems}
            meta={
              count ? (
                <span className="flex items-center gap-4">
                  {count} {count === 1 ? 'item' : 'items'} saved
                  <Link href="/shop" className="font-medium text-ink underline decoration-signal decoration-2 underline-offset-4">
                    Continue Shopping
                  </Link>
                </span>
              ) : null
            }
          />
          <WishlistView onCount={onCount} />
        </div>
      </Layout>
    </>
  );
}
