import ReadyToWearCard from './ReadyToWearCard';
import Link from 'next/link';

export default function ReadyToWearSection({ data }) {
  if (!data || !data.panels) return null;

  return (
    <section className="relative bg-black">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[2px] bg-black">
        {data.panels.map((panel, idx) => (
          <ReadyToWearCard key={panel._id || panel.id || idx} image={panel.image} alt={panel.alt} />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[2px] -translate-x-1/2 bg-[#FFD400] md:block" />

      <div 
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="bg-black/80 px-8 py-6 border-2 border-[#FFD400]">
          <h2 className="font-['Archivo'] font-extrabold uppercase text-3xl tracking-wide text-white md:text-4xl">
            {data.heading || "Featured Equipment"}
          </h2>
          <div className="mt-4">
            <Link
              href={data.ctaLink || "/shop"}
              className="inline-flex items-center gap-2 border-b-2 border-[#FFD400] pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400] transition hover:text-white hover:border-white"
            >
              {data.ctaLabel || "Shop Now"} →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}