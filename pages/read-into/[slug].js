// pages/read-into/[slug].js
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import BlogCard from '@/components/blog/BlogCard';
import { blogPosts } from '@/data/blog/blogData';

export default function ReadIntoSinglePage({ post, relatedPosts }) {
  if (!post) return null;

  return (
    <Layout>
      <Head>
        <title>{post.seoTitle || `${post.title} | MedBid Solutions`}</title>
        <meta name="description" content={post.seoDescription || post.excerpt} />
        <link rel="canonical" href={`https://medbidsolutions.com/read-into/${post.slug}`} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:image" content={post.coverImage} />
        <meta property="og:url" content={`https://medbidsolutions.com/read-into/${post.slug}`} />
        <meta property="og:type" content="article" />
      </Head>

      <div className="bg-white min-h-screen pt-32 pb-24">
        <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
          <Link href="/read-into" className="text-[11px] font-bold uppercase tracking-[0.15em] text-black/50 underline hover:text-black">
            &larr; Back to Guides &amp; Specs
          </Link>
          <span className="mt-6 block text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">
            {post.category}
          </span>
          <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-3xl text-black md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.15em] text-black/50">
            {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} · By {post.author}
          </p>
        </div>

        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="relative mx-auto mt-10 aspect-[16/9] w-full max-w-5xl border border-[#272930]/20">
            <div className="relative h-full w-full">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                sizes="(min-width: 1024px) 1000px, 100vw"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>

        {post.sections && post.sections.map((section, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <section key={idx} className="mx-auto max-w-6xl px-6 py-20 lg:px-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24 items-center">
                <div className={isEven ? "order-2 md:order-1" : "order-2 md:order-2"}>
                  {section.title && (
                    <h2 className="font-['Archivo'] font-extrabold uppercase text-3xl md:text-4xl text-black mb-6">
                      {section.title}
                    </h2>
                  )}
                  {section.content && (
                    <p className="font-['Inter'] text-lg text-black/70 leading-relaxed">
                      {section.content}
                    </p>
                  )}
                </div>
                {section.image && (
                  <div className={`relative aspect-[3/4] w-full border border-[#272930]/20 ${isEven ? 'order-1 md:order-2' : 'order-1 md:order-1'}`}>
                    <Image
                      src={section.image}
                      alt={section.title || `Section ${idx + 1}`}
                      fill
                      sizes="(min-width: 768px) 500px, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {post.closingText && (
          <section className="mx-auto max-w-4xl px-6 py-16 text-center border-t border-[#272930]/20">
            <p className="font-['Archivo'] font-bold text-2xl md:text-3xl text-black leading-relaxed">
              {post.closingText}
            </p>
          </section>
        )}

        {relatedPosts.length > 0 && (
          <section className="mx-auto mt-10 max-w-[1440px] border-t border-[#272930]/20 px-6 pt-16 lg:px-10">
            <h2 className="mb-10 text-center font-['Archivo'] font-extrabold uppercase text-2xl text-black">
              More From Guides &amp; Specs
            </h2>
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((related) => (
                <BlogCard key={related.id} post={related} />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: blogPosts.filter((p) => p.status === 'Published').map((post) => ({ params: { slug: post.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const post = blogPosts.find((p) => p.slug === params.slug && p.status === 'Published');

  if (!post) {
    return { notFound: true };
  }

  const relatedPosts = blogPosts
    .filter((p) => p.category === post.category && p.slug !== post.slug)
    .slice(0, 3);

  return {
    props: { post, relatedPosts },
  };
}