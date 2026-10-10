// components/home/Hero/HeroSection.jsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Search, ArrowRight, Zap, Package, MapPin, Star } from 'lucide-react';


const STAT_ICONS = [Zap, Package, MapPin, Star];

export default function HeroSection({ data }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  
  const heroContent = data?.hero || {};
  const heroQuickLinks = data?.heroQuickLinks || [];
  const heroStats = data?.heroStats || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <section className="relative min-h-screen bg-black overflow-hidden flex flex-col">
      {/* ── Decorative background grid ── */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(#FFD400 1px, transparent 1px), linear-gradient(90deg, #FFD400 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* ── Big yellow accent blob top-right ── */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-[#FFD400] opacity-[0.07] blur-[100px]" />

      {/* ── Diagonal yellow bar ── */}
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-full w-[45%] origin-bottom-right bg-[#FFD400] opacity-[0.03]"
        style={{ clipPath: 'polygon(30% 0, 100% 0, 100% 100%, 0% 100%)' }}
      />

      {/* ── Main content ── */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-6 pb-12 pt-36 lg:flex-row lg:items-center lg:gap-16 lg:px-10 lg:pb-20 lg:pt-40">

        {/* LEFT — copy + search */}
        <div className="flex flex-col items-start lg:flex-1">

          {/* Eyebrow */}
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#FFD400]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#FFD400]">
              {heroContent.eyebrow}
            </span>
          </div>

          {/* Headline — split for accent treatment */}
          <h1 className="mt-6 font-['Archivo'] font-extrabold uppercase leading-[0.95] text-white">
            <span className="block text-[11vw] min-[420px]:text-5xl md:text-6xl lg:text-7xl xl:text-[88px]">Shop</span>
            <span className="block text-[11vw] min-[420px]:text-5xl md:text-6xl lg:text-7xl xl:text-[88px]">
              Every
              <span className="relative inline-block">
                thing.
                <span
                  className="absolute -bottom-1 left-0 h-[5px] w-full bg-[#FFD400]"
                  aria-hidden="true"
                />
              </span>
            </span>
            <span className="mt-2 block text-[9vw] min-[420px]:text-4xl text-[#FFD400] md:text-5xl lg:text-6xl xl:text-7xl">
              Delivered Fast.
            </span>
          </h1>

          {/* Subcopy */}
          <p className="mt-7 max-w-lg text-sm leading-relaxed text-white/60 md:text-base">
            {heroContent.subcopy}
          </p>

          {/* Search bar */}
          <form
            onSubmit={handleSubmit}
            className="mt-9 flex w-full max-w-xl flex-col sm:flex-row sm:items-stretch border-2 border-white/15 bg-white/5 backdrop-blur-sm transition focus-within:border-[#FFD400] overflow-hidden"
          >
            <div className="flex flex-1 items-center gap-3 px-4 py-3 sm:py-0">
              <Search size={16} strokeWidth={1.75} className="flex-shrink-0 text-white/40" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={heroContent.searchPlaceholder}
                className="w-full bg-transparent py-2 sm:py-4 text-sm text-white placeholder:text-white/30 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex w-full sm:w-auto items-center justify-center gap-2 whitespace-nowrap bg-[#FFD400] px-6 py-4 sm:py-0 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-white hover:text-black"
            >
              Search
              <ArrowRight size={13} strokeWidth={2.5} />
            </button>
          </form>

          {/* Quick links */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/30">
              Popular:
            </span>
            {heroQuickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="border border-white/15 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-white/60 transition hover:border-[#FFD400] hover:text-[#FFD400]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* RIGHT — stats grid */}
        <div className="mt-16 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-0 lg:w-[400px] lg:flex-shrink-0 xl:w-[480px]">
          {heroStats.map((stat, i) => {
            const Icon = STAT_ICONS[i % STAT_ICONS.length];
            return (
              <div
                key={stat.label}
                className="group relative overflow-hidden border-2 border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:border-[#FFD400] hover:bg-[#FFD400]/5"
              >
                {/* Corner accent */}
                <span className="absolute right-0 top-0 h-6 w-6 border-b-2 border-l-2 border-[#FFD400] opacity-0 transition-opacity group-hover:opacity-100" />

                <Icon
                  size={18}
                  strokeWidth={1.5}
                  className="mb-4 text-[#FFD400] opacity-60"
                />
                <p className="font-['Archivo'] font-extrabold text-2xl min-[400px]:text-3xl lg:text-[22px] xl:text-3xl text-[#FFD400] break-words xl:tracking-tight">
                  {stat.value}
                </p>
                <p className="mt-2 text-[9px] min-[400px]:text-[10px] font-bold uppercase tracking-[0.15em] min-[400px]:tracking-[0.22em] text-white/40 break-words">
                  {stat.label}
                </p>
              </div>
            );
          })}

          {/* CTA card */}
          <Link
            href="/shop"
            className="group sm:col-span-2 flex items-center justify-between border-2 border-[#FFD400] bg-[#FFD400] px-6 py-5 transition hover:bg-black"
          >
            <span className="font-['Archivo'] font-extrabold uppercase tracking-wide text-black transition group-hover:text-[#FFD400]">
              Browse All Products
            </span>
            <ArrowRight
              size={20}
              strokeWidth={2}
              className="text-black transition group-hover:text-[#FFD400] group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>

      {/* ── Bottom border accent ── */}
      <div className="relative z-10 h-[3px] w-full bg-gradient-to-r from-transparent via-[#FFD400] to-transparent opacity-40" />
    </section>
  );
}