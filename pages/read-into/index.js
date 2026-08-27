import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import dbConnect from '@/lib/dbConnect';
import ReadInto from '@/models/ReadInto';

export default function ReadIntoPage({ items }) {
  return (
    <>
      <Head>
        <title>Guides &amp; Specs | NovaMart</title>
        <meta name="description" content="Wiring notes, maintenance guides and buying tips from NovaMart — explore our philosophy and how we test stock." />
        <link rel="canonical" href="https://novamart.com/read-into" />
        <meta property="og:title" content="Guides & Specs | NovaMart" />
        <meta property="og:description" content="Wiring notes, maintenance guides and buying tips." />
        <meta property="og:image" content="https://novamart.com/logo.png" />
        <meta property="og:url" content="https://novamart.com/read-into" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <div className="bg-white pt-32">


          {items.map((item, index) => {
            const isEven = index % 2 === 0;

            return (
              <section key={item._id} className={`mx-auto max-w-6xl px-6 py-24 lg:px-10 ${index === 0 ? 'border-b-2 border-black' : ''}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24 items-center">

                  <div className={`relative aspect-[4/3] w-full md:aspect-[4/5] ${isEven ? 'order-1 md:order-1' : 'order-1 md:order-2'}`}>
                    {item.coverImage1 && (
                      <div className={`absolute top-0 ${isEven ? 'left-0' : 'right-0'} w-2/3 aspect-[3/4] z-10 border-2 border-black`}>
                        <Image
                          src={item.coverImage1}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    {item.coverImage2 && (
                      <div className={`absolute bottom-0 ${isEven ? 'right-0' : 'left-0'} w-2/3 aspect-[3/4] z-0 border-2 border-black`}>
                        <Image
                          src={item.coverImage2}
                          alt={`${item.title} Detail`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className={isEven ? "order-2 md:order-2" : "order-2 md:order-1"}>
                    <h2 className="font-['Archivo'] font-extrabold uppercase text-4xl md:text-5xl text-black mb-6">
                      {item.title}
                    </h2>
                    <div className="font-['Inter'] text-lg text-black/70 space-y-6 leading-relaxed mb-10 whitespace-pre-wrap">
                      {item.summary}
                    </div>
                    <Link
                      href={`/read-into/${item.slug}`}
                      className="inline-block border-2 border-black px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-white"
                    >
                      Read {item.title}
                    </Link>
                  </div>

                </div>
              </section>
            );
          })}
        </div>
      </Layout>
    </>
  );
}

export async function getServerSideProps() {
  await dbConnect();
  const defaults = [
    { slug: "philosophy", title: "Our Philosophy", summary: "", coverImage1: "", coverImage2: "" },
    { slug: "craftsmanship", title: "Craftsmanship", summary: "", coverImage1: "", coverImage2: "" }
  ];

  for (const d of defaults) {
    await ReadInto.findOneAndUpdate({ slug: d.slug }, { $setOnInsert: d }, { upsert: true });
  }

  const items = await ReadInto.find().sort({ slug: -1 }).lean();

  return {
    props: {
      items: JSON.parse(JSON.stringify(items)),
    },
  };
}