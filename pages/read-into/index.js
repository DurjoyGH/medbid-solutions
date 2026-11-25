// pages/read-into/index.js
import Head from 'next/head';
import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import BlogCard from '@/components/blog/BlogCard';
import ContentHero from '@/components/content/ContentHero';
import EmptyState from '@/components/ui/EmptyState';
import { BookOpen } from 'lucide-react';
import { blogPosts, blogCategories } from '@/data/blog/blogData';

// NOTE: This route stays at /read-into to match existing nav links, but now
// serves as the real SRS FR-026 Blog module ("create, edit, publish, and
// unpublish blog posts, including SEO metadata"). The old ReadInto model/
// API (a rigid, hardcoded "philosophy"/"craftsmanship" 2-entry system, not
// a real blog — see models/ReadInto.js) is left in place, unused. Content
// here is mock data for this frontend step; a real Blog model/API is
// Step 2/3 work.
export default function ReadIntoPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const publishedPosts = blogPosts.filter((post) => post.status === 'Published');

  const filteredPosts = activeCategory === 'All'
    ? publishedPosts
    : publishedPosts.filter((post) => post.category === activeCategory);

  return (
    <>
      <Head>
        <title>Guides &amp; Specs | MedBid Solutions</title>
        <meta name="description" content="Buying guides, delivery tips, payment explainers and company news from MedBid Solutions." />
        <link rel="canonical" href="https://medbidsolutions.com/read-into" />
        <meta property="og:title" content="Guides & Specs | MedBid Solutions" />
        <meta property="og:description" content="Buying guides, delivery tips, payment explainers and company news from MedBid Solutions." />
        <meta property="og:image" content="https://medbidsolutions.com/logo.png" />
        <meta property="og:url" content="https://medbidsolutions.com/read-into" />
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
            {['All', ...blogCategories].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                  activeCategory === category ? 'border-ink bg-ink text-white' : 'border-ink/15 text-ink/70 hover:border-ink hover:text-ink'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="mt-10">
            {filteredPosts.length === 0 ? (
              <EmptyState icon={BookOpen} title="No posts in this category yet." action={{ label: 'Show all posts', onClick: () => setActiveCategory('All') }} />
            ) : (
              <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post) => (
                  <li key={post.id}>
                    <BlogCard post={post} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Layout>
    </>
  );
}