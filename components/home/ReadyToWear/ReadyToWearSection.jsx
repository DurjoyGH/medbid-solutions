// components/home/ReadyToWear/ReadyToWearSection.jsx — admin-managed deals promo.
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export default function ReadyToWearSection({ data }) {

  return (
    <section aria-labelledby="deals-promo-heading" className="pb-4 pt-8 sm:pb-6 sm:pt-12">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl bg-ink">
          {/* Two pictures side by side on a phone too, with the words centred over them. */}
          <div className="grid grid-cols-2">
            {data.panels.map((panel, idx) => (
              <div key={idx} className="relative aspect-[3/4] sm:aspect-auto sm:min-h-[420px]">
                {panel.image ? <Image src={panel.image} alt={panel.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover opacity-80 grayscale" /> : null}
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-ink/55 sm:bg-transparent sm:bg-gradient-to-r sm:from-ink/90 sm:via-ink/50 sm:to-transparent" aria-hidden="true" />
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center sm:justify-start sm:p-12 sm:text-left">
            <div className="max-w-md">
              <h2 id="deals-promo-heading" className="heading-display text-3xl text-white sm:text-5xl">
                {data.heading}
              </h2>
              <Link href={data.buttonLink} className="btn btn-signal btn-lg mt-6">
                {data.buttonLabel} <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
