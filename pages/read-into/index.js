// pages/read-into/index.js
import Head from 'next/head';
import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import BlogCard from '@/components/blog/BlogCard';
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
        <div className="bg-white pt-32">
          <div className="mx-auto max-w-[1440px] px-6 pb-10 text-center lg:px-10">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">
              MedBid Solutions Blog
            </span>
            <h1 className="mt-4 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Guides &amp; Specs
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-black/60 md:text-base">
              Buying guides, delivery tips, payment explainers and the occasional bit of company news —
              everything to help you shop smarter on MedBid Solutions.
            </p>
          </div>

          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-3 px-6 pb-12 lg:px-10">
            {['All', ...blogCategories].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`border-2 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.15em] transition ${
                  activeCategory === category
                    ? 'border-black bg-black text-[#FFD400]'
                    : 'border-black/20 text-black/60 hover:border-black hover:text-black'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="mx-auto max-w-[1440px] px-6 pb-24 lg:px-10">
            {filteredPosts.length === 0 ? (
              <p className="py-16 text-center text-sm text-black/50">No posts in this category yet.</p>
            ) : (
              <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </>
  );
}