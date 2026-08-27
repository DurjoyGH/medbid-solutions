import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';

export default function PrivacyPolicy() {
  const [policy, setPolicy] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/policies/privacy-policy')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setPolicy(data);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);
  return (
    <>
    <Head>
  <title>Privacy Policy | NovaMart</title>
  <meta name="description" content="Privacy Policy for NovaMart — how we collect, use, and protect your information." />
  <link rel="canonical" href="https://novamart.com/privacy-policy" />
  <meta property="og:title" content="Privacy Policy | NovaMart" />
  <meta property="og:description" content="Privacy Policy for NovaMart." />
  <meta property="og:image" content="https://novamart.com/logo.png" />
  <meta property="og:url" content="https://novamart.com/privacy-policy" />
  <meta property="og:type" content="website" />
</Head>
    <Layout>
      <div className="bg-white min-h-screen py-24 px-6 md:py-32 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <header className="mb-16 text-center">
            <h1 className="font-['Archivo'] font-extrabold uppercase text-4xl md:text-5xl lg:text-6xl text-black mb-6">
              Privacy Policy
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">
              Last Updated: June 2026
            </p>
          </header>

          <article className="prose prose-stone max-w-none text-black">
            {isLoading ? (
              <p className="text-center font-['Inter'] text-xl py-10">Loading policy...</p>
            ) : policy ? (
              <div className="whitespace-pre-line font-['Inter'] text-lg leading-relaxed">
                {policy.content}
              </div>
            ) : (
              <p className="text-center font-['Inter'] text-xl py-10">Policy not found.</p>
            )}
          </article>
        </div>
      </div>
    </Layout>
    </>
  );
}