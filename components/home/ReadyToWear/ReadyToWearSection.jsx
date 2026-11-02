import ReadyToWearCard from './ReadyToWearCard';
import Link from 'next/link';

export default function ReadyToWearSection({ data }) {
  if (!data || !data.panels) return null;

  return (
    <section className="relative bg-black overflow-hidden">
      {/* Image grid - stack vertically on mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 bg-black min-h-[300px] sm:min-h-[400px]">
        {data.panels.map((panel, idx) => (
          <ReadyToWearCard key={panel._id || panel.id || idx} image={panel.image} alt={panel.alt} />
        ))}
      </div>

      {/* Overlay text — centered, fully responsive */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <div className="bg-black/85 px-6 py-5 sm:px-8 sm:py-6 border-2 border-[#FFD400] w-full max-w-xs sm:max-w-md mx-auto">
          <h2 className="font-['Archivo'] font-extrabold uppercase text-xl sm:text-3xl md:text-4xl tracking-wide text-white leading-tight">
            {data.heading || 'Featured Equipment'}
          </h2>
          <div className="mt-3 sm:mt-4">
            <Link
              href={data.ctaLink || '/shop'}
              className="inline-flex items-center gap-2 border-b-2 border-[#FFD400] pb-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] transition hover:text-white hover:border-white"
            >
              {data.ctaLabel || 'Shop Now'} →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}