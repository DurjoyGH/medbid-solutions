// pages/read-into/[slug].js
import Head from 'next/head';
import Image from 'next/image';
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';
import Layout from '@/components/layout/Layout';
import BlogCard from '@/components/blog/BlogCard';
import { blogPosts } from '@/data/blog/blogData';

const longDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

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

      <article>
        <header className="container-page pb-8 pt-6 sm:pt-8">
          <ProductBreadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Guides & Specs', href: '/read-into' }, { label: post.title }]} />
          <div className="mx-auto mt-10 max-w-3xl text-center">
            {post.category ? <span className="badge bg-signal text-ink">{post.category}</span> : null}
            <h1 className="heading-display mt-4 text-[34px] text-ink sm:text-5xl">{post.title}</h1>
            <p className="mt-4 text-sm text-ink/55">
              {longDate.format(new Date(post.publishedAt))} · By {post.author}
            </p>
          </div>
        </header>

        {post.coverImage ? (
          <div className="container-page">
            <div className="relative mx-auto aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-2xl bg-mist">
              <Image src={post.coverImage} alt={post.title} fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover" priority />
            </div>
          </div>
        ) : null}

        {post.sections &&
          post.sections.map((section, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <section key={idx} className="container-page py-14 sm:py-20">
                <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 md:grid-cols-2 lg:gap-20">
                  <div className={isEven ? 'order-2 md:order-1' : 'order-2 md:order-2'}>
                    {section.title && <h2 className="heading-section mb-5">{section.title}</h2>}
                    {section.content && <p className="text-[17px] leading-relaxed text-ink/75">{section.content}</p>}
                  </div>
                  {section.image && (
                    <div className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-mist ${isEven ? 'order-1 md:order-2' : 'order-1 md:order-1'}`}>
                      <Image src={section.image} alt={section.title || `Section ${idx + 1}`} fill sizes="(min-width: 768px) 500px, 100vw" className="object-cover" />
                    </div>
                  )}
                </div>
              </section>
            );
          })}

        {post.closingText && (
          <section className="container-page">
            <blockquote className="mx-auto max-w-4xl border-t border-ink/10 py-14 text-center">
              <p className="font-display text-2xl font-extrabold leading-snug tracking-tight text-ink sm:text-3xl">{post.closingText}</p>
            </blockquote>
          </section>
        )}
      </article>

      {relatedPosts.length > 0 && (
        <section aria-labelledby="more-posts-h" className="bg-mist py-14 sm:py-20">
          <div className="container-page">
            <h2 id="more-posts-h" className="heading-section mt-4">More From Guides &amp; Specs</h2>
            <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((related) => (
                <li key={related.id}>
                  <BlogCard post={related} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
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