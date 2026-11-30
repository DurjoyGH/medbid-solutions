import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import AuthInput from '@/components/auth/AuthInput';
import { toast } from 'sonner';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import ContentHero from '@/components/content/ContentHero';
import usePublicSettings from '@/hooks/usePublicSettings';
import { CONTACT_FALLBACK } from '@/lib/settings/schema';
import { CONTACT_LIMITS } from '@/lib/contact/schema';

export default function ContactPage() {
  const settings = usePublicSettings();
  const email = settings?.supportEmail || CONTACT_FALLBACK.supportEmail;
  const phone = settings?.supportPhone || CONTACT_FALLBACK.supportPhone;
  const address = settings?.address || CONTACT_FALLBACK.address;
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
      <ContentHero label="Contact Us" title="Get in Touch" intro="Whether you need a spec sheet, help sourcing a part, or want to place a bulk order, our team is ready to help." />
      <div className="container-page py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <ul className="space-y-3">
            {[
              { icon: Mail, label: 'Email', value: email, href: `mailto:${email}` },
              { icon: Phone, label: 'Phone', value: phone, href: `tel:${phone.replace(/[^+\d]/g, '')}` },
              { icon: MapPin, label: 'Warehouse', value: address },
            ].map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="card flex items-center gap-4 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-signal text-ink">
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[13px] text-ink/55">{label}</h2>
                  {href ? (
                    <a href={href} translate="no" className="break-words text-lg font-semibold text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-signal hover:decoration-2">
                      {value}
                    </a>
                  ) : (
                    <p className="text-lg font-semibold text-ink">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <form className="card flex flex-col gap-5 p-5 sm:p-8" onSubmit={handleSubmit}>
            <h2 className="font-display text-xl font-extrabold tracking-tight">Send us a message</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <AuthInput label={<>Full Name <span className="text-danger" aria-hidden="true">*</span></>} id="name" name="name" required maxLength={CONTACT_LIMITS.name} autoComplete="name" placeholder="Enter your full name" value={formData.name} onChange={handleChange} />
              <AuthInput label={<>Email Address <span className="text-danger" aria-hidden="true">*</span></>} type="email" id="email" name="email" required maxLength={CONTACT_LIMITS.email} autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
            </div>
            <AuthInput label={<>Subject <span className="text-danger" aria-hidden="true">*</span></>} id="subject" name="subject" required maxLength={CONTACT_LIMITS.subject} autoComplete="off" placeholder="What is this regarding?" value={formData.subject} onChange={handleChange} />
            <div>
              <label htmlFor="message" className="field-label">
                Message <span className="text-danger" aria-hidden="true">*</span>
              </label>
              <textarea id="message" name="message" rows={6} required maxLength={CONTACT_LIMITS.message} placeholder="How can we help you?" value={formData.message} onChange={handleChange} className="field" />
            </div>
            <button type="submit" disabled={isLoading} aria-busy={isLoading || undefined} className="btn btn-primary btn-lg sm:self-start">
              <Send size={16} aria-hidden="true" /> {isLoading ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
    </>
  );
}