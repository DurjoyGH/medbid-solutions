// components/home/Hero/HeroContent.jsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { heroContent, heroQuickLinks } from '@/data/home/heroData';

export default function HeroContent() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="flex flex-col items-start text-left">
      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-[#FFD400]">
        <span className="inline-block h-2 w-2 bg-[#FFD400] border border-white" />
        {heroContent.eyebrow}
      </span>

      <h1 className="mt-5 font-['Archivo'] font-extrabold uppercase text-4xl leading-[1.05] text-white md:text-5xl lg:text-6xl">
        {heroContent.headline}
      </h1>

      <p className="mt-5 max-w-md text-sm leading-relaxed text-white/70 md:text-base">
        {heroContent.subcopy}
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-lg items-stretch border-2 border-white/20 bg-white transition focus-within:border-[#FFD400]"
      >
        <div className="flex flex-1 items-center gap-2 px-4">
          <Search size={16} strokeWidth={1.75} className="flex-shrink-0 text-black/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={heroContent.searchPlaceholder}
            className="w-full bg-transparent py-3.5 text-sm text-black placeholder:text-black/40 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="whitespace-nowrap bg-[#FFD400] px-6 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-[#FFD400]"
        >
          Search
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Popular:</span>
        {heroQuickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="border border-white/25 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-white/80 transition hover:border-[#FFD400] hover:text-[#FFD400]"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}