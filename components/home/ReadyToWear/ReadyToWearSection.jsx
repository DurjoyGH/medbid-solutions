// components/home/ReadyToWear/ReadyToWearSection.jsx — admin-managed deals promo.
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export default function ReadyToWearSection({ data }) {
  if (!data || !data.panels) return null;

  return (
    <section aria-labelledby="deals-promo-heading" className="py-16 sm:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl bg-ink">
          <div className="grid grid-cols-1 sm:grid-cols-2">
            {data.panels.map((panel, idx) => (
              <div key={panel._id || panel.id || idx} className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[420px]">
                {panel.image ? <Image src={panel.image} alt={panel.alt || ''} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover opacity-80 grayscale" /> : null}
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent sm:bg-gradient-to-r sm:from-ink/90 sm:via-ink/50" aria-hidden="true" />
          <div className="absolute inset-0 flex items-end p-6 sm:items-center sm:p-12">
            <div className="max-w-md">
              <h2 id="deals-promo-heading" className="heading-display text-3xl text-white sm:text-5xl">
                {data.heading || 'Featured Equipment'}
              </h2>
              <Link href={data.ctaLink || '/shop'} className="btn btn-signal btn-lg mt-6">
                {data.ctaLabel || 'Shop Now'} <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
