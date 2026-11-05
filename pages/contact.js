import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import AuthInput from '@/components/auth/AuthInput';
import { toast } from 'sonner';

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok) throw new Error(data.error || data.message || 'Failed to send message');

      toast.success(data.message || 'Message sent! We will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };
  return (
    <>
    <Head>
      <title>Contact Us | MedBid Solutions</title>
      <meta name="description" content="Get in touch with MedBid Solutions — questions about stock, orders, or bulk supply. We're based in Dhaka, Bangladesh." />
      <link rel="canonical" href="https://medbidsolutions.com/contact" />
      <meta property="og:title" content="Contact Us | MedBid Solutions" />
      <meta property="og:description" content="Get in touch with MedBid Solutions." />
      <meta property="og:image" content="https://medbidsolutions.com/logo.png" />
      <meta property="og:url" content="https://medbidsolutions.com/contact" />
      <meta property="og:type" content="website" />
    </Head>
    <Layout>

      <div className="bg-white min-h-screen py-24 px-6 md:py-32 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">

            <div className="flex flex-col justify-center">
              <h1 className="font-['Archivo'] font-extrabold uppercase text-4xl md:text-5xl text-black mb-8">
                Get in Touch
              </h1>
              <p className="font-['Inter'] text-lg text-black/70 leading-relaxed mb-12 max-w-md">
                Whether you need a spec sheet, help sourcing a part, or want to place a bulk order, our team is ready to help.
              </p>

              <div className="space-y-8">
                <div className="border-l-4 border-[#FFD400] pl-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-2">Email</h3>
                  <a href="mailto:support@medbidsolutions.com" className="font-['Inter'] text-xl text-black transition hover:text-[#B58900]">
                    support@medbidsolutions.com
                  </a>
                </div>

                <div className="border-l-4 border-[#FFD400] pl-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-2">Phone</h3>
                  <a href="tel:+8801570237565" className="font-['Inter'] text-xl text-black transition hover:text-[#B58900]">
                    +880 1570-237565
                  </a>
                </div>

                <div className="border-l-4 border-[#FFD400] pl-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-2">Warehouse</h3>
                  <p className="font-['Inter'] text-xl text-black">
                    Dhaka, Bangladesh
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 md:p-12 border border-[#272930]/20">
              <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                <AuthInput
                  label={<>Full Name <span className="text-[#B3261E]">*</span></>}
                  id="name"
                  name="name"
                  required
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                />

                <AuthInput
                  label={<>Email Address <span className="text-[#B3261E]">*</span></>}
                  type="email"
                  id="email"
                  name="email"
                  required
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                />

                <AuthInput
                  label={<>Subject <span className="text-[#B3261E]">*</span></>}
                  id="subject"
                  name="subject"
                  required
                  placeholder="What is this regarding?"
                  value={formData.subject}
                  onChange={handleChange}
                />

                <div>
                  <label htmlFor="message" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">
                    Message <span className="text-[#B3261E]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    required
                    placeholder="How can we help you?"
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none resize-none theme-scrollbar transition-colors"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-4 w-full bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition hover:bg-[#FFD400] hover:text-black disabled:opacity-50"
                >
                  {isLoading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

          </div>
        </div>
      </div>
    </Layout>
    </>
  );
}