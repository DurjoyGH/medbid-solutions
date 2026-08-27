import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import { Plus, Minus } from 'lucide-react';

export default function FaqsPage() {
  const [openId, setOpenId] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/faqs')
      .then(res => res.json())
      .then(data => setFaqs(data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const faqJsonLd = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  } : null;

  return (
    <>
    <Head>
      <title>FAQs | NovaMart</title>
      <meta name="description" content="Answers to common questions about NovaMart products, shipping, warranty, and policies." />
      <link rel="canonical" href="https://novamart.com/faqs" />
      <meta property="og:title" content="FAQs | NovaMart" />
      <meta property="og:description" content="Frequently asked questions about NovaMart." />
      <meta property="og:image" content="https://novamart.com/logo.png" />
      <meta property="og:url" content="https://novamart.com/faqs" />
      <meta property="og:type" content="website" />
      {faqJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
          />
        )}
    </Head>
    <Layout>
      
      <div className="bg-white min-h-screen py-24 px-6 md:py-32 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <header className="mb-16 text-center">
            <h1 className="font-['Archivo'] font-extrabold uppercase text-4xl md:text-5xl lg:text-6xl text-black mb-6">
              Frequently Asked Questions
            </h1>
            <p className="font-['Inter'] text-lg text-black/70 max-w-xl mx-auto leading-relaxed">
              Find answers to common questions about our products, shipping, and warranty. If you need further assistance, please contact us.
            </p>
          </header>

          <div className="border-t-2 border-black">
            {isLoading ? (
              <div className="py-10 text-center text-black/50 font-['Inter'] text-xl">Loading FAQs...</div>
            ) : faqs.length === 0 ? (
              <div className="py-10 text-center text-black/50 font-['Inter'] text-xl">No FAQs available at the moment.</div>
            ) : (
              faqs.map((faq) => (
                <div key={faq._id} className="border-b-2 border-black">
                  <button 
                    onClick={() => setOpenId(openId === faq._id ? null : faq._id)} 
                    className="w-full flex items-center justify-between py-6 md:py-8 text-left group"
                  >
                    <span className="font-['Archivo'] font-bold text-xl md:text-2xl text-black group-hover:text-[#B58900] transition-colors">
                      {faq.question}
                    </span>
                    <span className="text-black shrink-0 ml-4">
                      {openId === faq._id ? <Minus size={20} strokeWidth={1.75} /> : <Plus size={20} strokeWidth={1.75} />}
                    </span>
                  </button>
                  <div 
                    className={`overflow-hidden transition-all duration-500 ease-in-out ${
                      openId === faq._id ? 'max-h-[500px] opacity-100 pb-8' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <p className="font-['Inter'] text-lg text-black/70 leading-relaxed pr-8 whitespace-pre-line">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </Layout>
    </>
  );
}