import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import dbConnect from '@/lib/dbConnect';
import About from '@/models/About';

export default function AboutPage({ content }) {
  return (
    <>
      <Head>
        <title>About Us | NovaMart</title>
        <meta name="description" content="Discover the story of NovaMart." />
      </Head>
      <Layout>
        <div className="bg-white min-h-screen py-24 px-6 md:py-32 lg:px-10">
          <div className="mx-auto max-w-3xl">
            <h1 className="font-['Archivo'] font-extrabold uppercase text-4xl md:text-5xl text-black mb-12 text-center">
              About Us
            </h1>
            <div className="font-['Inter'] text-lg text-black/70 leading-loose whitespace-pre-wrap">
              {content}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}

export async function getServerSideProps() {
  await dbConnect();
  
  try {
    const aboutData = await About.findOne({});
    return {
      props: {
        content: aboutData ? aboutData.content : "Welcome to NovaMart. We are your reliable source for electrical and machinery supplies.",
      },
    };
  } catch (error) {
    return {
      props: {
        content: "Welcome to NovaMart. We are your reliable source for electrical and machinery supplies.",
      },
    };
  }
}