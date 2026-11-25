// pages/404.js — branded not-found page (statically generated).
import Head from 'next/head';
import Link from 'next/link';
import { Search } from 'lucide-react';
import Layout from '@/components/layout/Layout';

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>Page Not Found | MedBid Solutions</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Layout>
        <div className="container-page flex flex-col items-center py-20 text-center sm:py-28">
          <p className="tabular font-display text-7xl font-black tracking-tight text-ink sm:text-8xl">404</p>
          <h1 className="heading-display mt-4 text-3xl sm:text-4xl">This page isn’t on the shelf</h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/65">The link may be outdated, or the page was moved. Search the catalog or head back to the homepage.</p>
          <form action="/search" method="get" role="search" className="mt-8 flex w-full max-w-md gap-2">
            <label htmlFor="nf-search" className="sr-only">
              Search products
            </label>
            <input id="nf-search" name="q" type="search" placeholder="Search products, brands…" className="field flex-1" />
            <button type="submit" className="btn btn-primary">
              <Search size={16} aria-hidden="true" /> Search
            </button>
          </form>
          <div className="mt-6 flex gap-2.5">
            <Link href="/" className="btn btn-outline">
              Go to Home
            </Link>
            <Link href="/shop" className="btn btn-ghost">
              Browse the shop
            </Link>
          </div>
        </div>
      </Layout>
    </>
  );
}
