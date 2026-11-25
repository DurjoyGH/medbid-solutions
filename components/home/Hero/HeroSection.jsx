// components/home/Hero/HeroSection.jsx
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { Search, ArrowRight, ChevronLeft, ChevronRight, Truck, CreditCard, Star, ImageOff, Pause, Play } from 'lucide-react';
import { formatPrice } from '@/utils/format';

/* Counts up once on mount; renders the final value immediately for reduced motion. */
function AnimatedCounter({ value, duration = 1600, decimals = 0, suffix = '' }) {
  const [count, setCount] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return undefined;
    started.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frameId;
    let startTime = null;
    const animate = (t) => {
      if (startTime === null) startTime = t;
      const progress = Math.min((t - startTime) / duration, 1);
      setCount(value * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frameId = requestAnimationFrame(animate);
    };
    setCount(0);
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  const formatted = decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toLocaleString('en-US');
  return (
    <span className="tabular">
      {formatted}
      {suffix}
    </span>
  );
}

const TRUST_PILLS = [
  { label: 'COD', sub: 'Pay on delivery' },
  { label: 'Verified', sub: 'Sellers only' },
  { label: '7-day', sub: 'Easy returns' },
];

const BENEFIT_CARDS = [
  { id: 'cod', title: '100% Cash on Delivery', sub: 'Pay in cash when your order arrives', icon: CreditCard, href: '/shop', tone: 'signal' },
  { id: 'delivery', title: 'Nationwide Delivery', sub: 'Fast delivery across Bangladesh', icon: Truck, href: '/shop', tone: 'light' },
];

const FALLBACK_SLIDES = [
  { id: '1', name: 'Smart LED TV — 43"', price: 28900, image: null },
  { id: '2', name: 'Wireless Earbuds Pro', price: 2499, image: null },
  { id: '3', name: 'Stainless Steel Cookware Set', price: 3850, image: null },
];

const AUTOPLAY_MS = 4000;

function ProductShowcase({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const playing = slides.length > 1 && !paused && !userPaused && !reducedMotion;

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, playing, slides.length]);

  const go = (dir) => setIndex((i) => (i + dir + slides.length) % slides.length);
  const current = slides[index];
  const href = current?.slug ? `/products/${current.slug}` : '/shop';
  const image = current?.images?.[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Popular Products"
      className="flex h-full flex-col overflow-hidden rounded-2xl bg-white text-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-center justify-between gap-2 border-b border-ink/10 px-4 py-3">
        <h2 className="text-sm font-semibold">Popular Products</h2>
        {slides.length > 1 ? (
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setUserPaused((v) => !v)} aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'} className="flex h-8 w-8 items-center justify-center rounded-full text-ink/60 hover:bg-mist hover:text-ink">
              {userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => go(-1)} aria-label="Previous product" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:border-ink">
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next product" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:border-ink">
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <Link href={href} className="group flex flex-1 flex-col" aria-live={playing ? 'off' : 'polite'}>
        <div className="relative mx-4 mt-4 flex min-h-[180px] flex-1 items-center justify-center overflow-hidden rounded-xl bg-mist">
          {image ? (
            <Image
              key={current.id}
              src={image}
              alt={current.name}
              fill
              sizes="(min-width: 1024px) 340px, 90vw"
              priority={index === 0}
              loading={index === 0 ? undefined : 'eager'}
              className="animate-fade-in object-contain p-5 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <ImageOff size={36} strokeWidth={1.4} className="text-ink/25" aria-hidden="true" />
          )}
        </div>
        <div className="flex items-end justify-between gap-3 px-4 pb-4 pt-3">
          <div className="min-w-0">
            <p className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug">{current?.name || 'Featured Product'}</p>
            <p className="price mt-1 font-display text-xl font-extrabold">
              {current?.salePrice ? formatPrice(current.salePrice) : current?.price ? formatPrice(current.price) : '৳—'}
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-signal text-ink transition-transform group-hover:translate-x-0.5" aria-hidden="true">
            <ArrowRight size={18} />
          </span>
        </div>
      </Link>

      {slides.length > 1 ? (
        <div className="flex justify-center gap-1.5 pb-4">
          {slides.map((s, i) => (
            <button
              key={s.id || i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show product ${i + 1} of ${slides.length}`}
              aria-current={i === index ? 'true' : undefined}
              className="flex h-6 items-center px-0.5"
            >
              <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === index ? 'w-5 bg-ink' : 'w-1.5 bg-ink/20'}`} />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function HeroSection({ data }) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const heroContent = data?.hero || {};
  const heroQuickLinks = data?.heroQuickLinks || [];
  const slides = (data?.bestSellers?.length ? data.bestSellers : FALLBACK_SLIDES).slice(0, 5);
  const showEyebrow = heroContent.eyebrow && heroContent.eyebrow !== 'MedBid Solutions Marketplace';

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section aria-labelledby="hero-heading" className="container-page pt-4 sm:pt-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_340px_250px]">
        {/* Main panel */}
        <div className="relative overflow-hidden rounded-2xl bg-ink px-5 py-8 text-white sm:px-10 sm:py-12 lg:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-signal/[0.07] blur-2xl" />

          <div className="hero-rise relative max-w-2xl">
            {showEyebrow ? (
              <span className="inline-flex items-center rounded-full border border-signal/40 bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">{heroContent.eyebrow}</span>
            ) : (
              <Image src="/medbidsolutions.png" alt="MedBid Solutions" width={192} height={48} priority className="h-10 w-auto sm:h-11" />
            )}

            <h1 id="hero-heading" className="heading-display mt-6 text-[34px] text-white sm:text-5xl xl:text-[56px]">
              {heroContent.headline || 'Online Shopping in Bangladesh, All in One Place'}
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-base">{heroContent.subcopy || 'Buy everything — pay Cash on Delivery'}</p>

            <form onSubmit={handleSubmit} role="search" className="mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row">
              <label htmlFor="hero-search" className="sr-only">
                Search products
              </label>
              <div className="relative flex-1">
                <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45" />
                <input
                  id="hero-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={heroContent.searchPlaceholder || 'Search products, brands…'}
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-12 w-full rounded-lg bg-white pl-11 pr-4 text-[15px] text-ink placeholder:text-ink/45"
                />
              </div>
              <div className="flex gap-2.5">
                <button type="submit" className="btn btn-signal btn-lg flex-1 sm:flex-none">
                  Search
                </button>
                <Link href="/shop" className="btn btn-on-dark btn-lg flex-1 sm:flex-none">
                  Shop now <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </form>

            {heroQuickLinks.length > 0 && (
              <div className="no-scrollbar -mx-5 mt-5 flex items-center gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                <span className="shrink-0 text-[13px] text-white/50">Popular:</span>
                {heroQuickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex h-8 shrink-0 items-center rounded-full border border-white/15 px-3 text-[13px] text-white/85 transition-colors hover:border-signal hover:text-signal"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:max-w-lg">
              <div>
                <dt className="sr-only">Overall Rating</dt>
                <dd className="flex items-center gap-1.5 font-display text-2xl font-extrabold sm:text-[28px]">
                  <AnimatedCounter value={4.9} decimals={1} duration={1200} />
                  <Star size={16} aria-hidden="true" className="fill-signal text-signal" />
                </dd>
                <dd className="mt-1 text-xs text-white/55" aria-hidden="true">
                  Overall Rating
                </dd>
              </div>
              <div>
                <dt className="sr-only">Customer Reviews</dt>
                <dd className="font-display text-2xl font-extrabold sm:text-[28px]">
                  <AnimatedCounter value={12800} suffix="+" />
                </dd>
                <dd className="mt-1 text-xs text-white/55" aria-hidden="true">
                  Customer Reviews
                </dd>
              </div>
              <div>
                <dt className="sr-only">Verified Products</dt>
                <dd className="font-display text-2xl font-extrabold text-signal sm:text-[28px]">
                  <AnimatedCounter value={3500} suffix="+" duration={1800} />
                </dd>
                <dd className="mt-1 text-xs text-white/55" aria-hidden="true">
                  Verified Products
                </dd>
              </div>
            </dl>

            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {TRUST_PILLS.map(({ label, sub }) => (
                <li key={label} className="flex items-center gap-2 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                  <span className="font-semibold text-white">{label}</span>
                  <span className="text-white/55">{sub}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Showcase */}
        <ProductShowcase slides={slides} />

        {/* Benefits */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:grid-cols-1">
          {BENEFIT_CARDS.map(({ id, title, sub, icon: Icon, href, tone }) => (
            <Link
              key={id}
              href={href}
              className={`group flex flex-col justify-between gap-6 rounded-2xl p-5 transition-transform hover:-translate-y-0.5 ${
                tone === 'signal' ? 'bg-signal text-ink' : 'bg-mist text-ink'
              }`}
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone === 'signal' ? 'bg-ink text-signal' : 'bg-white text-ink shadow-lift'}`}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-extrabold leading-tight tracking-tight">{title}</p>
                <p className="mt-1 text-[13px] text-ink/65">{sub}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold">
                  Shop now <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style jsx>{`
        .hero-rise {
          animation: hero-rise 600ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
        }
        @keyframes hero-rise {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
        }
      `}</style>
    </section>
  );
}
