import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import Image from 'next/image';
import dbConnect from '@/lib/dbConnect';
import ReadInto from '@/models/ReadInto';

export default function ReadIntoSinglePage({ item }) {
  if (!item) {
    return (
      <Layout>
        <div className="flex h-screen items-center justify-center bg-white">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-3xl text-black">Page not found</h1>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Head>
        <title>{item.title} | NovaMart</title>
        <meta name="description" content={item.summary || `Read into ${item.title}`} />
      </Head>
      
      <div className="bg-white min-h-screen pt-32 pb-24">


        {item.sections && item.sections.map((section, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <section key={idx} className={`mx-auto max-w-6xl px-6 py-24 lg:px-10 ${idx === item.sections.length - 1 ? 'pb-24' : ''}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24 items-center">
                <div className={isEven ? "order-2 md:order-1" : "order-2 md:order-2"}>
                  {section.title && (
                    <h2 className="font-['Archivo'] font-extrabold uppercase text-3xl md:text-4xl text-black mb-8">
                      {section.title}
                    </h2>
                  )}
                  {section.content && (
                    <div className="font-['Inter'] text-lg text-black/70 space-y-6 leading-relaxed whitespace-pre-wrap">
                      {section.content}
                    </div>
                  )}
                </div>
                {section.image && (
                  <div className={`relative aspect-[3/4] w-full border-2 border-black ${isEven ? 'order-1 md:order-2' : 'order-1 md:order-1'}`}>
                    <Image 
                      src={section.image} 
                      alt={section.title || `Section ${idx+1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {item.finalText && (
          <section className="mx-auto max-w-4xl px-6 py-16 text-center border-t-2 border-black">
            <p className="font-['Archivo'] font-bold text-3xl md:text-4xl text-black leading-relaxed whitespace-pre-wrap">
              {item.finalText}
            </p>
          </section>
        )}
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ params }) {
  await dbConnect();
  const { slug } = params;
  const itemDoc = await ReadInto.findOne({ slug }).lean();
  
  if (!itemDoc) {
    return { notFound: true };
  }
  
  const item = JSON.parse(JSON.stringify(itemDoc));
  
  return {
    props: { item },
  };
}