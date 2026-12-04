// pages/blog/index.js — every published post, filtered by category.
import { useState } from 'react';
import Head from 'next/head';
import { BookOpen } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import BlogCard from '@/components/blog/BlogCard';
import ContentHero from '@/components/content/ContentHero';
import EmptyState from '@/components/ui/EmptyState';
import { BLOG_CATEGORIES } from '@/lib/blog/schema';
import { listPublished } from '@/lib/blog/server';

const SITE = 'https://medbidsolutions.com';
const DESCRIPTION = 'Buying guides, delivery tips, payment explainers and company news from MedBid Solutions.';
const PER_PAGE = 12;

export async function getStaticProps() {
  // Rebuilt at most once a minute, and at once when a post is saved in the admin panel.
  return { props: { posts: await listPublished() }, revalidate: 60 };
}

export default function BlogPage({ posts }) {
  const [category, setCategory] = useState('All');
  const [shown, setShown] = useState(PER_PAGE);
  const filtered = category === 'All' ? posts : posts.filter((post) => post.category === category);
  const choose = (next) => {
    setCategory(next);
    setShown(PER_PAGE);
  };

  return (
    <>
      <Head>
        <title>Guides &amp; Specs | MedBid Solutions</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={`${SITE}/blog`} />
        <meta property="og:title" content="Guides & Specs | MedBid Solutions" />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={`${SITE}/medbidsolutions.png`} />
        <meta property="og:url" content={`${SITE}/blog`} />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <ContentHero
          label="Guides & Specs"
          title="Guides & Specs"
          intro="Buying guides, delivery tips, payment explainers and the occasional bit of company news — everything to help you shop smarter on MedBid Solutions."
        />
        <div className="container-page pb-20 pt-10">
          <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {['All', ...BLOG_CATEGORIES].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => choose(name)}
                className={`inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                  category === name ? 'border-ink bg-ink text-white' : 'border-ink/15 text-ink/70 hover:border-ink hover:text-ink'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="mt-10">
            {filtered.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title={posts.length === 0 ? 'No articles yet. Please check back soon.' : 'No posts in this category yet.'}
                action={posts.length === 0 ? { label: 'Go to the shop', href: '/shop' } : { label: 'Show all posts', onClick: () => choose('All') }}
              />
            ) : (
              <>
                <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.slice(0, shown).map((post) => (
                    <li key={post.id}>
                      <BlogCard post={post} />
                    </li>
                  ))}
                </ul>
                {filtered.length > shown ? (
                  <div className="mt-12 text-center">
                    <button type="button" className="btn btn-outline" onClick={() => setShown((n) => n + PER_PAGE)}>Show more</button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </Layout>
    </>
  );
}
