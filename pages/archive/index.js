// pages/archive/index.js
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

export default function ArchivePage({ archives }) {
  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
       <Head>
        <title>Past Catalogs | NovaMart</title>
        <meta name="description" content="Browse NovaMart's earlier stock catalogs — past supply runs and seasonal availability." />
        <link rel="canonical" href="https://novamart.com/archive" />
        <meta property="og:title" content="Past Catalogs | NovaMart" />
        <meta property="og:description" content="Earlier stock catalogs from NovaMart." />
        <meta property="og:image" content="https://novamart.com/logo.png" />
        <meta property="og:url" content="https://novamart.com/archive" />
        <meta property="og:type" content="website" />
      </Head>
      <AnnouncementBar />
      <Navbar />



      <main className="px-6 pt-32 pb-16 lg:px-10">
        <div className="mx-auto max-w-[1440px]">

          <div className="mb-12 flex items-end justify-between border-b-2 border-black pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-black/50">
                {archives.length} Catalogs
              </p>
              <h2 className="mt-2 font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
                Earlier Stock Runs
              </h2>
            </div>
          </div>

          <div className="space-y-24">
            {archives.map((collection, index) => (
              <ArchiveCollectionRow key={collection._id} collection={collection} reverse={index % 2 !== 0} />
            ))}
          </div>
        </div>
      </main>

      <ReadIntoSection />
      <Footer />
    </div>
  );
}

function ArchiveCollectionRow({ collection, reverse }) {
  const formatDate = (d) => {
    if (!d) return "-";
    try { return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }
    catch(e) { return d; }
  };

  return (
    <article className={`grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16 ${reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}>
      <Link href={`/archive/${collection.slug}`} className="group relative block overflow-hidden border-2 border-black">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F5]">
          <Image
            src={collection.coverImage}
            alt={collection.name}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover grayscale transition-transform duration-700 group-hover:scale-105 group-hover:grayscale-0"
          />
          <div className="absolute left-4 top-4">
            <span className="bg-[#FFD400] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-black border-2 border-black">
              Archived
            </span>
          </div>
        </div>
      </Link>

      <div className="flex flex-col justify-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-black/50">
          {collection.season}
        </p>
        <h2 className="mt-3 font-['Archivo'] font-extrabold uppercase text-3xl text-black md:text-4xl">
          {collection.name}
        </h2>
        <p className="mt-1 text-sm italic text-black/60">{collection.tagline}</p>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t-2 border-black pt-6">
          {[
            { label: 'Launched', value: formatDate(collection.launchedAt) },
            { label: 'Archived', value: formatDate(collection.archivedAt) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/40">{label}</p>
              <p className="mt-1 text-sm text-black font-mono">{value}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-sm leading-relaxed text-black/70 line-clamp-4">
          {collection.description}
        </p>

        <Link
          href={`/archive/${collection.slug}`}
          className="mt-8 w-fit border-2 border-black px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-white"
        >
          View Catalog
        </Link>
      </div>
    </article>
  );
}

export async function getServerSideProps() {
  const { default: dbConnect } = await import('@/lib/dbConnect');
  const { default: Archive } = await import('@/models/Archive');
  const { default: Product } = await import('@/models/Product');

  await dbConnect();
  
  const archives = await Archive.find({}).sort({ createdAt: -1 }).lean();

  return {
    props: {
      archives: JSON.parse(JSON.stringify(archives)),
    },
  };
}