// components/home/Hero/HeroSection.jsx
// Fills one screen below the header on laptop/desktop (lg+): copy + search on
// the left, a product showcase on a podium in the middle, benefit cards on the
// right. Stacks into a single column on smaller screens.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  Wallet,
  Star,
  MessageSquareText,
  BadgeCheck,
  ImageOff,
  Pause,
  Play,
  ShoppingCart,
  Laptop,
  House,
  Heart,
  Stethoscope,
  Tag,
} from 'lucide-react';
import { formatPrice } from '@/utils/format';

const FALLBACK_SLIDES = [
  { id: '1', name: 'Smart LED TV — 43"', price: 28900, image: null },
  { id: '2', name: 'Wireless Earbuds Pro', price: 2499, image: null },
  { id: '3', name: 'Stainless Steel Cookware Set', price: 3850, image: null },
];

const AUTOPLAY_MS = 4500;

function chipIcon(label = '') {
  const l = label.toLowerCase();
  if (l.includes('electronic')) return Laptop;
  if (l.includes('home') || l.includes('kitchen')) return House;
  if (l.includes('beauty')) return Heart;
  if (l.includes('medical') || l.includes('health')) return Stethoscope;
  return Tag;
}

/** "Shop Everything. Delivered Fast." -> ["Shop Everything.", "Delivered Fast."] */
function splitHeadline(text) {
  const m = text.match(/^(.+?[.!?])\s+(.+)$/);
  return m ? [m[1], m[2]] : [text, null];
}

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

/* ── Decorative artwork (brand colours only) ───────────────────────────── */

function BrushHighlight() {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 110" preserveAspectRatio="none" className="absolute -inset-x-[4%] -bottom-[8%] top-[6%] -z-10 h-[104%] w-[108%]">
      <path
        d="M14 34 C 70 14, 250 4, 404 16 C 414 34, 416 62, 404 84 C 300 96, 120 100, 18 92 C 6 76, 4 52, 14 34 Z"
        className="fill-signal"
      />
      <path d="M40 22 C 140 12, 260 10, 380 18" className="fill-none stroke-signal-hover" strokeWidth="5" strokeLinecap="round" />
      <path d="M60 104 C 170 94, 280 96, 360 100" className="fill-none stroke-ink" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

function Sparks({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 56" className={className}>
      <g className="stroke-signal" strokeWidth="6" strokeLinecap="round">
        <path d="M10 30 L18 6" />
        <path d="M26 36 L48 16" />
        <path d="M30 50 L56 46" />
      </g>
    </svg>
  );
}

/* ── Product showcase ──────────────────────────────────────────────────── */

function Showcase({ slides, index, setIndex, playing }) {
  const current = slides[index];
  const href = current?.slug ? `/products/${current.slug}` : '/shop';
  const image = current?.images?.[0];
  const price = current?.salePrice ? formatPrice(current.salePrice) : current?.price ? formatPrice(current.price) : '৳—';

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* glow + arc behind the card */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[38%] h-[85%] w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/25 blur-3xl" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[34%] aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-signal/80 shadow-[0_0_40px_rgb(255_212_0/0.55),inset_0_0_30px_rgb(255_212_0/0.35)] [mask-image:linear-gradient(to_bottom,black_30%,transparent_62%)]"
      />

      <div className="hero-card relative z-10 w-full max-w-[300px] sm:max-w-[330px] xl:w-[min(100%,330px,calc((100svh_-_100px)_*_0.44))]">
        <div className="rounded-[28px] bg-white p-2.5 shadow-pop ring-1 ring-ink/5" aria-live={playing ? 'off' : 'polite'}>
          <Link href={href} className="group block" tabIndex={-1} aria-hidden="true">
            <div className="relative aspect-square overflow-hidden rounded-[22px] bg-mist">
              {image ? (
                <Image
                  key={current.id}
                  src={image}
                  alt=""
                  fill
                  sizes="330px"
                  priority={index === 0}
                  loading={index === 0 ? undefined : 'eager'}
                  className="animate-fade-in object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-ink/25">
                  <ImageOff size={40} strokeWidth={1.4} />
                </div>
              )}
            </div>
          </Link>
          <div className="relative -mt-7 mx-2 flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-lift ring-1 ring-ink/5">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-ink">
                <Link href={href} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
                  {current?.name || 'Featured Product'}
                </Link>
              </p>
              <p className="price font-display text-2xl font-extrabold leading-tight text-ink">{price}</p>
            </div>
            <Link
              href={href}
              aria-label={`View ${current?.name || 'product'}`}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-signal text-ink shadow-[0_8px_20px_-6px_rgb(255_212_0/0.9)] transition-transform hover:scale-105"
            >
              <ShoppingCart size={20} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* podium */}
      <div aria-hidden="true" className="relative z-0 -mt-12 h-[88px] w-[118%] max-w-[400px]">
        <div className="absolute inset-x-[2%] bottom-0 h-9 rounded-[50%] bg-white shadow-[0_12px_26px_-6px_rgb(255_212_0/0.95)] ring-2 ring-signal/70" />
        <div className="absolute inset-x-[2%] bottom-[18px] top-[26px] bg-gradient-to-b from-mist to-white" />
        <div className="absolute inset-x-0 top-0 h-[54px] rounded-[50%] bg-gradient-to-b from-white to-mist shadow-[inset_0_-6px_14px_rgb(39_41_48/0.06)] ring-1 ring-ink/5" />
      </div>

      {slides.length > 1 ? (
        <div className="relative z-10 mt-4 flex justify-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id || i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show product ${i + 1} of ${slides.length}`}
              aria-current={i === index ? 'true' : undefined}
              className="flex h-6 items-center px-0.5"
            >
              <span className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${i === index ? 'w-8 bg-ink' : 'w-2 bg-ink/20'}`} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CarouselControls({ count, go, userPaused, setUserPaused, className = '' }) {
  if (count < 2) return null;
  const btn = 'flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-lift ring-1 ring-ink/10 transition-colors hover:bg-ink hover:text-white';
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button type="button" onClick={() => setUserPaused((v) => !v)} aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'} className="flex h-9 w-9 items-center justify-center rounded-full text-ink/55 hover:bg-white hover:text-ink">
        {userPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
      <button type="button" onClick={() => go(-1)} aria-label="Previous product" className={btn}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Next product" className={btn}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}

/* ── Benefit cards ─────────────────────────────────────────────────────── */

function BenefitCard({ tone, icon: Icon, title, sub, art, className = '' }) {
  const signal = tone === 'signal';
  return (
    <Link
      href="/shop"
      className={`group relative flex min-h-[168px] flex-col xl:min-h-0 xl:flex-1 overflow-hidden rounded-[26px] p-5 shadow-pop transition-transform duration-300 hover:-translate-y-1 xl:p-6 ${
        signal ? 'bg-signal text-ink' : 'bg-white text-ink ring-1 ring-ink/5'
      } ${className}`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-signal">
        <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="relative z-10 mt-4 max-w-[11ch] font-display text-[22px] font-extrabold leading-[1.08] tracking-tight xl:text-2xl">{title}</p>
      <p className={`relative z-10 mt-2 max-w-[15ch] text-sm leading-snug ${signal ? 'text-ink/75' : 'text-ink/65'}`}>{sub}</p>
      <span className="relative z-10 mt-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-lift ring-1 ring-ink/10 transition-transform group-hover:translate-x-1" aria-hidden="true">
        <ArrowRight size={18} />
      </span>
      {art}
    </Link>
  );
}

/* ── Hero ──────────────────────────────────────────────────────────────── */

export default function HeroSection({ data }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const heroContent = data?.hero || {};
  const heroQuickLinks = data?.heroQuickLinks || [];
  const slides = (data?.bestSellers?.length ? data.bestSellers : FALLBACK_SLIDES).slice(0, 5);
  const [lineOne, lineTwo] = splitHeadline(heroContent.headline || 'Online Shopping in Bangladesh, All in One Place');
  const showEyebrow = heroContent.eyebrow && heroContent.eyebrow !== 'MedBid Solutions Marketplace';

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const playing = slides.length > 1 && !hovered && !userPaused && !reducedMotion;

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, playing, slides.length]);

  const go = (dir) => setIndex((i) => (i + dir + slides.length) % slides.length);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate -mt-16 overflow-hidden bg-gradient-to-br from-white via-mist to-mist pt-16 xl:h-[calc(100svh-36px)] xl:min-h-[664px] xl:max-h-[1004px]"
    >
      {/* ── background shapes ── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 -top-24 h-52 w-52 rounded-full bg-signal sm:-left-28 sm:-top-28 sm:h-64 sm:w-64" />
        <svg viewBox="0 0 640 140" preserveAspectRatio="none" className="absolute bottom-0 left-0 hidden h-[min(5rem,8vh)] w-[46%] xl:block">
          <path d="M0 140 L0 70 C 140 20, 300 18, 440 64 C 530 94, 600 110, 640 140 Z" className="fill-ink" />
          <path d="M0 62 C 140 12, 300 10, 440 56 C 530 86, 600 102, 640 132" className="fill-none stroke-signal" strokeWidth="5" />
        </svg>
        <svg viewBox="0 0 400 220" preserveAspectRatio="none" className="absolute bottom-0 right-0 h-32 w-[42%] sm:h-40 lg:h-48 lg:w-[24%]">
          <path d="M400 0 C 360 90, 230 170, 0 220 L400 220 Z" className="fill-signal" />
        </svg>
      </div>

      <div className="container-page relative flex h-full flex-col pb-12 pt-5 sm:pt-6 xl:pb-[min(4.5rem,8vh)] xl:pt-[min(1.5rem,3vh)]">
        {/* ── main grid ── */}
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] items-center gap-10 pt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8 lg:pt-8 xl:pt-0 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.8fr)_minmax(0,0.6fr)] xl:gap-10">
          {/* left: copy */}
          <div className="hero-rise relative min-w-0">
            {showEyebrow ? (
              <span className="mb-4 inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow-lift ring-1 ring-ink/10">{heroContent.eyebrow}</span>
            ) : null}

            <h1 id="hero-heading" className="heading-display text-[40px] leading-[1.02] text-ink sm:text-[56px] lg:text-[clamp(2.5rem,min(4.6vw,7vh),4.1rem)]">
              <span className="relative inline-block sm:whitespace-nowrap">
                {lineOne}
                {lineTwo ? <Sparks className="absolute -right-7 -top-3 w-6 sm:-right-12 sm:-top-4 sm:w-10" /> : null}
              </span>
              {lineTwo ? (
                <>
                  <br />
                  <span className="relative isolate mt-2 inline-block px-[0.12em] sm:mt-3 sm:whitespace-nowrap">
                    <BrushHighlight />
                    {lineTwo}
                  </span>
                </>
              ) : null}
            </h1>

            <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-ink/70 lg:mt-[min(1.75rem,2.4vh)] xl:text-[min(17px,2.3vh)]">{heroContent.subcopy || 'Buy everything — pay Cash on Delivery'}</p>

            <form onSubmit={handleSubmit} role="search" className="mt-6 flex max-w-[44rem] flex-col gap-3 sm:flex-row lg:mt-[min(2rem,3vh)]">
              <label htmlFor="hero-search" className="sr-only">
                Search products
              </label>
              <div className="flex h-14 flex-1 items-center rounded-full bg-white pl-5 pr-1.5 shadow-lift ring-1 ring-ink/10 focus-within:ring-2 focus-within:ring-ink">
                <Search size={19} aria-hidden="true" className="shrink-0 text-ink/45" />
                <input
                  id="hero-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={heroContent.searchPlaceholder || 'Search for products, brands and more…'}
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] text-ink placeholder:text-ink/45 focus-visible:!shadow-none"
                />
                <button type="submit" className="btn btn-signal h-11 rounded-full px-6 text-[15px] font-bold shadow-[0_8px_18px_-8px_rgb(255_212_0/0.9)]">
                  Search
                </button>
              </div>
              <Link href="/shop" className="btn h-14 rounded-full border-2 border-ink bg-white px-6 text-[15px] font-semibold text-ink hover:bg-ink hover:text-white">
                Shop now <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </form>

            {heroQuickLinks.length > 0 && (
              <div className="no-scrollbar -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0 lg:mt-[min(1.5rem,2.4vh)] xl:gap-1.5">
                <span className="shrink-0 text-sm text-ink/60">Popular:</span>
                {heroQuickLinks.map((link) => {
                  const Icon = chipIcon(link.label);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-white px-3.5 text-sm font-medium xl:h-9 xl:gap-1.5 xl:px-3 xl:text-[13px] text-ink ring-1 ring-ink/15 transition-colors hover:bg-ink hover:text-white hover:ring-ink"
                    >
                      <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}

            <dl className="mt-7 flex max-w-[40rem] items-center lg:mt-[min(2.25rem,3vh)]">
              {[
                { icon: Star, iconClass: 'fill-signal text-signal', value: <AnimatedCounter value={4.9} decimals={1} duration={1200} />, label: 'Overall Rating' },
                { icon: MessageSquareText, value: <AnimatedCounter value={12800} suffix="+" />, label: 'Customer Reviews' },
                { icon: BadgeCheck, value: <AnimatedCounter value={3500} suffix="+" duration={1800} />, label: 'Verified Products' },
              ].map(({ icon: Icon, iconClass, value, label }, i) => (
                <div key={label} className={`flex min-w-0 items-center gap-2.5 ${i > 0 ? 'ml-3 border-l border-ink/15 pl-3 sm:ml-4 sm:pl-4 2xl:ml-6 2xl:pl-6' : ''}`}>
                  {iconClass ? (
                    <Icon size={30} aria-hidden="true" className={`hidden shrink-0 sm:block ${iconClass}`} />
                  ) : (
                    <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal text-ink sm:flex">
                      <Icon size={18} strokeWidth={2} aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-xl font-extrabold leading-none text-ink sm:text-[26px]">{value}</dd>
                    <dd aria-hidden="true" className="mt-1 whitespace-nowrap text-xs text-ink/60 sm:text-[13px]">
                      {label}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* middle: showcase */}
          <section
            aria-roledescription="carousel"
            aria-label="Popular Products"
            className="relative flex flex-col items-center"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
          >
            <Showcase slides={slides} index={index} setIndex={setIndex} playing={playing} />
            <CarouselControls className="mt-3" count={slides.length} go={go} userPaused={userPaused} setUserPaused={setUserPaused} />
          </section>

          {/* right: benefits */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:flex xl:h-full xl:max-h-[480px] xl:flex-col xl:justify-center xl:gap-5 xl:py-2">
            <BenefitCard
              tone="signal"
              icon={Wallet}
              title="100% Cash on Delivery"
              sub="Pay in cash when your order arrives"
              className="xl:[transform:perspective(900px)_rotateY(-8deg)_rotateZ(1.5deg)]"
              art={<img src="/illustrations/parcel-box.svg" alt="" aria-hidden="true" width={420} height={360} className="pointer-events-none absolute -bottom-3 -right-3 w-[52%] max-w-[170px] transition-transform duration-300 group-hover:-translate-y-1" />}
            />
            <BenefitCard
              tone="light"
              icon={Truck}
              title="Nationwide Delivery"
              sub="Fast delivery across Bangladesh"
              className="xl:-ml-6 xl:[transform:perspective(900px)_rotateY(-8deg)_rotateZ(-1deg)]"
              art={<img src="/illustrations/bangladesh-delivery-map.webp" alt="" aria-hidden="true" width={376} height={560} className="pointer-events-none absolute -bottom-1 right-3 w-[34%] max-w-[118px] drop-shadow-[0_8px_14px_rgb(39_41_48/0.18)] transition-transform duration-300 group-hover:-translate-y-1" />}
            />
          </div>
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
