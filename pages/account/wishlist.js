// pages/account/wishlist.js
import Head from 'next/head';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import AccountLayout from '@/components/account/AccountLayout';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import WishlistView from '@/components/wishlist/WishlistView';

export default function AccountWishlistPage() {
  const [count, setCount] = useState(null);
  const onCount = useCallback((n) => setCount(n), []);

  return (
    <>
      <Head>
        <title>Wishlist | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader
          title="Wishlist"
          description={count ? `${count} items saved` : undefined}
          action={
            <Link href="/shop" className="btn btn-outline btn-sm">
              Continue Shopping
            </Link>
          }
        />
        <WishlistView
          gridClass="grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
          onCount={onCount}
          onUnauthenticated={() => {
            window.location.href = '/auth/login';
          }}
        />
      </AccountLayout>
    </>
  );
}
