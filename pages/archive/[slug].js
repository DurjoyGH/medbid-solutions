//pages/archive/[slug].js
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

const formatDate = (d) => {
  if (!d) return "-";
  try { return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }
  catch(e) { return d; }
};

export default function ArchiveCollectionPage({ collection }) {
   const siteUrl = "https://novamart.com";
  const pageUrl = `${siteUrl}/archive/${collection.slug}`;
  const description = collection.description?.slice(0, 160) || `${collection.name} — an archived NovaMart catalog.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: description,
    url: pageUrl,
    image: collection.coverImage,
  };
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <Head>
        <title>{collection.name} | Archive | NovaMart</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={`${collection.name} | NovaMart Archive`} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={collection.coverImage} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>
      <AnnouncementBar />
      <Navbar />



      <main className="px-6 pt-32 pb-16 lg:px-10">
        <div className="mx-auto max-w-[1440px]">

          <div className="grid grid-cols-1 gap-12 border-b-2 border-black pb-14 lg:grid-cols-[1fr_340px]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-black/50">About This Catalog</p>
              <h2 className="mt-3 font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
                {collection.tagline}
              </h2>
              <p className="mt-5 text-sm leading-loose text-black/70">{collection.description}</p>
              <Link
                href="/archive"
                className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-black/60 underline transition hover:text-black"
              >
                ← Back to Archive
              </Link>
            </div>

            <div className="border-2 border-black p-6 self-start">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-black/50 mb-4">Catalog Details</p>
              <div className="space-y-4">
                {[
                  { label: 'Season', value: collection.season },
                  { label: 'Launched', value: formatDate(collection.launchedAt) },
                  { label: 'Archived', value: formatDate(collection.archivedAt) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex flex-col border-b-2 border-black/10 pb-4 last:border-b-0 last:pb-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/40">{label}</span>
                    <span className="mt-1 text-sm text-black font-mono">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 border-2 border-[#FFD400] bg-[#FFD400]/10 px-4 py-2.5 text-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black">
                  This catalog is archived
                </span>
              </div>
            </div>
          </div>

          {collection.gridImages?.length > 0 && (
            <div className={`mt-14 grid gap-4 sm:gap-6 ${
              collection.gridImages.length === 1 ? 'grid-cols-1 sm:w-2/3 md:w-1/2 mx-auto' :
              collection.gridImages.length === 2 ? 'grid-cols-2' :
              collection.gridImages.length === 4 ? 'grid-cols-2 md:grid-cols-4' :
              'grid-cols-2 md:grid-cols-3'
            }`}>
              {collection.gridImages.map((src, i) => (
                <div key={i} className="relative overflow-hidden border-2 border-black bg-[#F5F5F5] aspect-[3/4]">
                  <Image
                    src={src}
                    alt={`${collection.name} look ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </main>

      <ReadIntoSection />
      <Footer />
    </div>
  );
}

export async function getServerSideProps({ params }) {
  const { default: dbConnect } = await import('@/lib/dbConnect');
  const { default: Archive } = await import('@/models/Archive');
  const { default: Product } = await import('@/models/Product');
  await import('@/models/Collection');

  await dbConnect();
  
  const archive = await Archive.findOne({ slug: params.slug }).lean();
  if (!archive) {
    return { notFound: true };
  }

  return {
    props: {
      collection: JSON.parse(JSON.stringify(archive)),
    },
  };
}