// pages/about.js
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';
import HighlightStrip from '@/components/content/HighlightStrip';
import { getPublicPage } from '@/lib/content/server';
import { withIcons } from '@/components/content/icons';

// The words and picture are edited in Admin > Policies & FAQs.
export async function getServerSideProps() {
  return { props: await getPublicPage('about') };
}

export default function AboutPage({ content }) {
  const { hero, stats, story, values } = content;

  return (
    <>
      <Head>
        <title>About Us | MedBid Solutions</title>
        <meta name="description" content="Learn about MedBid Solutions — one marketplace for electronics, home, beauty, and more, with secure payments and nationwide delivery." />
        <link rel="canonical" href="https://medbidsolutions.com/about" />
        <meta property="og:title" content="About Us | MedBid Solutions" />
        <meta property="og:description" content="MedBid Solutions is your one-stop marketplace for electronics, home, beauty, and more." />
        <meta property="og:url" content="https://medbidsolutions.com/about" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <ContentHero label="About Us" title={hero.title} intro={hero.intro} />
        <HighlightStrip items={withIcons(stats)} />

        <section className="container-page grid grid-cols-1 gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="heading-section mt-4">{story.heading}</h2>
            {story.paragraphs.map((paragraph, i) => (
              <p key={i} className={`${i === 0 ? 'mt-5' : 'mt-4'} text-[15px] leading-relaxed text-ink/70`}>{paragraph}</p>
            ))}
            <Link href="/shop" className="btn btn-primary btn-lg mt-8">
              {story.buttonLabel}
            </Link>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-mist">
            <Image src={story.image} alt={story.imageAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </section>

        <section aria-labelledby="values-h" className="bg-mist py-16 sm:py-20">
          <div className="container-page">
            <h2 id="values-h" className="heading-section mt-4">{values.heading}</h2>
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {values.items.map((v, i) => (
                <li key={i} className="card p-6 sm:p-8">
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{v.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{v.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Layout>
    </>
  );
}