// pages/blog/[slug].js — one published post.
import Head from 'next/head';
import Image from 'next/image';
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';
import Layout from '@/components/layout/Layout';
import BlogCard from '@/components/blog/BlogCard';
import { getPublished, listRelated } from '@/lib/blog/server';
import { formatDay } from '@/utils/format';
import { jsonLdString } from '@/utils/jsonLd';

const SITE = 'https://medbidsolutions.com';

// Pages are built when first asked for, so posts written after a deploy work too.
export const getStaticPaths = async () => ({ paths: [], fallback: 'blocking' });

export async function getStaticProps({ params }) {
  const post = await getPublished(params.slug);
  if (!post) return { notFound: true, revalidate: 60 };
  return { props: { post, related: await listRelated(post) }, revalidate: 60 };
}

/** The text of a section: an empty line starts a new paragraph. */
function Paragraphs({ text }) {
  return text.split(/\n\s*\n/).map((paragraph, i) => (
    <p key={i} className="mt-4 whitespace-pre-line break-words text-[17px] leading-relaxed text-ink/75 first:mt-0">{paragraph.trim()}</p>
  ));
}

export default function BlogPostPage({ post, related }) {
  const url = `${SITE}/blog/${post.slug}`;
  const description = post.seoDescription || post.excerpt;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    ...(post.coverImage ? { image: [post.coverImage] } : {}),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Organization', name: post.author },
    mainEntityOfPage: url,
  };

  return (
    <Layout>
      <Head>
        <title>{post.seoTitle || `${post.title} | MedBid Solutions`}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={description} />
        {post.coverImage ? <meta property="og:image" content={post.coverImage} /> : null}
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      </Head>

      <article>
        <header className="container-page pb-8 pt-6 sm:pt-8">
          <ProductBreadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Guides & Specs', href: '/blog' }, { label: post.title }]} />
          <div className="mx-auto mt-10 max-w-3xl text-center">
            <span className="badge bg-signal text-ink">{post.category}</span>
            <h1 className="heading-display mt-4 break-words text-[34px] text-ink sm:text-5xl">{post.title}</h1>
            <p className="mt-4 text-sm text-ink/55">
              <time dateTime={post.publishedDay}>{formatDay(post.publishedDay)}</time> · By {post.author}
            </p>
          </div>
        </header>

        {post.coverImage ? (
          <div className="container-page">
            <div className="relative mx-auto aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-2xl bg-mist">
              <Image src={post.coverImage} alt="" fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover" priority />
            </div>
          </div>
        ) : null}

        {post.sections.map((section, index) => {
          // Pictures swap sides from one section to the next; on a phone they come first.
          const pictureRight = index % 2 === 0;
          return (
            <section key={index} className="container-page py-10 sm:py-14">
              <div className={`mx-auto grid grid-cols-1 items-center gap-8 ${section.image ? 'max-w-6xl md:grid-cols-2 lg:gap-20' : 'max-w-3xl'}`}>
                <div className={section.image && !pictureRight ? 'order-2' : 'order-2 md:order-1'}>
                  {section.title ? <h2 className="heading-section mb-5 break-words">{section.title}</h2> : null}
                  {section.content ? <Paragraphs text={section.content} /> : null}
                </div>
                {section.image ? (
                  <div className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-mist ${pictureRight ? 'order-1 md:order-2' : 'order-1'}`}>
                    <Image src={section.image} alt={section.title || ''} fill sizes="(min-width: 768px) 500px, 100vw" className="object-cover" />
                  </div>
                ) : null}
              </div>
            </section>
          );
        })}

        {post.closingText ? (
          <section className="container-page">
            <blockquote className="mx-auto max-w-4xl border-t border-ink/10 py-14 text-center">
              <p className="break-words font-display text-2xl font-extrabold leading-snug tracking-tight text-ink sm:text-3xl">{post.closingText}</p>
            </blockquote>
          </section>
        ) : null}
      </article>

      {related.length > 0 ? (
        <section aria-labelledby="more-posts-h" className="bg-mist py-14 sm:py-20">
          <div className="container-page">
            <h2 id="more-posts-h" className="heading-section mt-4">More From Guides &amp; Specs</h2>
            <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <BlogCard post={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </Layout>
  );
}
