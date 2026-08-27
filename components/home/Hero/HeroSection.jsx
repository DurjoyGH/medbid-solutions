// components/home/Hero/HeroSection.jsx
import HeroContent from './HeroContent';
import { heroStats } from '@/data/home/heroData';

export default function HeroSection() {
  return (
    <section className="relative bg-black px-6 py-20 lg:px-10 lg:py-28 border-b-2 border-[#FFD400]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <HeroContent />

        <div className="grid grid-cols-2 gap-4">
          {heroStats.map((stat) => (
            <div
              key={stat.label}
              className="border-2 border-white/15 bg-white/[0.03] px-5 py-6 text-center transition hover:border-[#FFD400]"
            >
              <p className="font-['Archivo'] font-extrabold text-2xl text-[#FFD400] md:text-3xl">
                {stat.value}
              </p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}