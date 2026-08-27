import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import { useState, useEffect } from 'react';

export default function SizeGuidePage() {
  const [sizeGuides, setSizeGuides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSizeGuides = async () => {
      try {
        const res = await fetch("/api/size-guides");
        const data = await res.json();
        setSizeGuides(data);
      } catch (error) {
        console.error("Failed to fetch size guides", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSizeGuides();
  }, []);

  return (
    <>
    <Head>
      <title>Spec & Rating Guide | NovaMart</title>
      <meta name="description" content="Find the right spec with the NovaMart rating guide — voltage, wattage and sizing charts for our electrical and machinery products." />
      <link rel="canonical" href="https://novamart.com/size-guide" />
      <meta property="og:title" content="Spec & Rating Guide | NovaMart" />
      <meta property="og:description" content="Spec and rating guide for NovaMart products." />
      <meta property="og:image" content="https://novamart.com/logo.png" />
      <meta property="og:url" content="https://novamart.com/size-guide" />
      <meta property="og:type" content="website" />
    </Head>
    <Layout>
      
      <div className="bg-white min-h-screen py-24 px-6 md:py-32 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-16 text-center">
            <h1 className="font-['Archivo'] font-extrabold uppercase text-4xl md:text-5xl lg:text-6xl text-black mb-6">
              Spec & Rating Guide
            </h1>
            <p className="font-['Inter'] text-lg text-black/70 max-w-xl mx-auto leading-relaxed">
              Find the right spec for the job. Refer to the charts below for voltage, wattage and sizing details.
            </p>
          </header>

          <div className="space-y-16">
            {isLoading ? (
              <div className="text-center text-black/50 font-['Inter'] text-xl py-10">
                Loading spec guides...
              </div>
            ) : sizeGuides.length === 0 ? (
              <div className="text-center text-black/50 font-['Inter'] text-xl py-10">
                No spec guides available at the moment.
              </div>
            ) : (
              sizeGuides.map((guide) => (
                <div key={guide._id} className="bg-white border-2 border-black p-6 md:p-10">
                  <div className="mb-8">
                    <h2 className="font-['Archivo'] font-extrabold uppercase text-3xl text-black mb-2">
                      {guide.name}
                    </h2>
                  <p className="font-['Inter'] text-lg text-black/60">
                    {guide.description}
                  </p>
                </div>
                
                <div className="overflow-x-auto mb-8">
                  <table className="w-full text-left min-w-[500px]">
                    <thead>
                      <tr className="border-b-2 border-black">
                        {guide.headers.map((h, i) => (
                          <th key={i} className="py-4 px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/60">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {guide.rows.map((row, ri) => (
                        <tr key={ri} className="hover:bg-black/5 transition duration-300">
                          {row.map((cell, ci) => (
                            <td key={ci} className={`py-5 px-4 font-mono text-base ${ci === 0 ? 'text-black font-bold' : 'text-black/70'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {guide.tips && (
                  <div className="bg-[#F5F5F5] p-5 border-l-4 border-[#FFD400]">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black mb-2">Spec Tip</p>
                    <p className="font-['Inter'] text-base text-black/70">{guide.tips}</p>
                  </div>
                )}
              </div>
            )))}
          </div>

        </div>
      </div>
    </Layout>
    </>
  );
}