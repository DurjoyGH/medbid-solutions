// components/home/Hero/HeroSection.jsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  Search, ArrowRight, ChevronLeft, ChevronRight,
  Truck, CreditCard, RotateCcw, ShieldCheck, Star,
} from 'lucide-react';

/* ─── Animated number counter component ───────────────────────────────────────── */
function AnimatedCounter({ value, duration = 1600, decimals = 0, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let frameId;
    const target = typeof value === 'number' ? value : parseFloat(value) || 0;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic: 1 - (1 - progress)^3
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = target * easeOut;

      setCount(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [value, duration]);

  const formatted = decimals > 0
    ? count.toFixed(decimals)
    : Math.floor(count).toLocaleString('en-US');

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ─── Inline styles scoped to the hero ─────────────────────────────────────── */
const HERO_STYLES = `
  @keyframes heroFadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes heroPulse {
    0%, 100% { transform: scale(1); }
    50%       { transform: scale(1.04); }
  }
  .hero-fade-up { animation: heroFadeUp 0.55s ease both; }
  .hero-fade-up-1 { animation-delay: 0.05s; }
  .hero-fade-up-2 { animation-delay: 0.15s; }
  .hero-fade-up-3 { animation-delay: 0.25s; }
  .hero-fade-up-4 { animation-delay: 0.35s; }
  .hero-fade-up-5 { animation-delay: 0.45s; }

  .hero-dot {
    transition: width 0.3s ease, background 0.3s ease;
  }
  .hero-headline {
    white-space: nowrap !important;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  .hero-card-left {
    padding: 40px 44px;
  }

  .hero-stats-capsule {
    display: flex;
    align-items: center;
    gap: 32px;
    flex-wrap: nowrap;
    margin-bottom: 28px;
    width: 100%;
  }

  .hero-trust-row {
    display: flex;
    align-items: center;
    gap: 32px;
    flex-wrap: nowrap;
    margin-bottom: 28px;
    width: 100%;
  }

  .hero-search-row {
    display: flex;
    gap: 12px;
    align-items: center;
    flex-wrap: nowrap;
    margin-bottom: 22px;
    width: 100%;
  }

  .hero-popular-row {
    display: flex;
    flex-wrap: nowrap;
    gap: 8px;
    margin-top: 0px;
    align-items: center;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .hero-popular-row::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 640px) {
    .hero-section {
      padding-left: 12px !important;
      padding-right: 12px !important;
    }
    .hero-card-left {
      padding: 24px 14px !important;
    }
    .hero-stats-capsule {
      gap: 10px !important;
      justify-content: space-between !important;
      margin-bottom: 22px !important;
    }
    .hero-stat-divider {
      display: block !important;
      height: 22px !important;
      opacity: 0.35 !important;
    }
    .hero-trust-row {
      gap: 10px !important;
      justify-content: space-between !important;
      margin-bottom: 22px !important;
    }
    .hero-search-row {
      gap: 8px !important;
      margin-bottom: 20px !important;
    }
  }
`;

/* ─── Trust pills shown under the headline ──────────────────────────────────── */
const TRUST_PILLS = [
  { label: 'COD',      sub: 'Pay on delivery' },
  { label: 'Verified', sub: 'Sellers only' },
  { label: '7-day',    sub: 'Easy returns' },
];

/* ─── Right-side benefit cards ──────────────────────────────────────────────── */
const BENEFIT_CARDS = [
  {
    id: 'cod',
    title: '100% Cash on\u00A0Delivery',
    sub: 'Pay in cash when your order arrives',
    icon: CreditCard,
    gradient: 'linear-gradient(135deg, #fff0f3 0%, #ffe4ea 100%)',
    iconBg: '#E63946',
    href: '/shop',
  },
  {
    id: 'delivery',
    title: 'Nationwide\u00A0Delivery',
    sub: 'Fast delivery across Bangladesh',
    icon: Truck,
    gradient: 'linear-gradient(135deg, #eef4ff 0%, #ddeaff 100%)',
    iconBg: '#2563EB',
    href: '/shop',
  },
];

/* ─── Fallback showcase slides ───────────────────────────────────────────────── */
const FALLBACK_SLIDES = [
  { id: '1', name: 'Smart LED TV — 43"',          price: 28900, image: null },
  { id: '2', name: 'Wireless Earbuds Pro',         price: 2499,  image: null },
  { id: '3', name: 'Stainless Steel Cookware Set', price: 3850,  image: null },
];

/* ─── Helpers ────────────────────────────────────────────────────────────────── */
// Handles plain numbers, Decimal128 objects ({ $numberDecimal: '...' }), and strings
const fmt = (n) => {
  const raw = n != null && typeof n === 'object' && '$numberDecimal' in n
    ? n.$numberDecimal
    : n;
  const num = Number(raw);
  return isNaN(num) || raw == null ? '৳—' : '৳' + num.toLocaleString('en-BD');
};

/* ─── Component ─────────────────────────────────────────────────────────────── */
export default function HeroSection({ data }) {
  const router = useRouter();
  const [query, setQuery]     = useState('');
  const [slide, setSlide]     = useState(0);
  const [dir, setDir]         = useState(null); // 'next' | 'prev'

  const heroContent    = data?.hero           || {};
  const heroQuickLinks = data?.heroQuickLinks  || [];
  const slides         = (data?.bestSellers?.length ? data.bestSellers : FALLBACK_SLIDES).slice(0, 5);

  /* Auto-advance every 3 seconds */
  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setTimeout(() => advance('next'), 3000);
    return () => clearTimeout(t);
  }, [slide, slides.length]);

  const advance = (direction) => {
    setDir(direction);
    setTimeout(() => {
      setSlide((s) =>
        direction === 'next'
          ? (s + 1) % slides.length
          : (s - 1 + slides.length) % slides.length
      );
      setDir(null);
    }, 200);
  };

  const goTo = (i) => {
    setDir('next');
    setTimeout(() => { setSlide(i); setDir(null); }, 200);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const current = slides[slide];

  return (
    <>
      <style>{HERO_STYLES}</style>

      {/* ── Outer wrapper — light background, full-screen, below fixed navbar ── */}
      <section
        aria-label="Hero"
        className="hero-section"
        style={{
          background: '#f7f8fa',
          backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          position: 'relative',
          overflow: 'hidden',
          /* 36px announcement + ~64px navbar = 100px fixed header; +4px breathing room only */
          paddingTop: '50px',
          paddingBottom: '20px',
          paddingLeft: '20px',
          paddingRight: '20px',
          minHeight: '100vh',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {/* Top gradient overlay */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'linear-gradient(180deg,rgba(255,255,255,0.6) 0%,rgba(247,248,250,0) 40%)',
          }}
        />

        {/* ── Max-width container ── */}
        <div
          className="hero-grid"
          style={{
            maxWidth: '1360px',
            margin: '0 auto',
            width: '100%',
            display: 'grid',
            gridTemplateColumns: '1fr 264px 216px',
            gap: '16px',
            alignItems: 'stretch',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* ══════════════════════════════════════
              LEFT — copy + search + trust pills
          ══════════════════════════════════════ */}
          <div
            className="hero-card-left"
            style={{
              background: '#272930',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {/* Decorative blobs */}
            <div aria-hidden="true" style={{ position:'absolute', top:'-60px', right:'-60px', width:'220px', height:'220px', borderRadius:'50%', background:'radial-gradient(circle,rgba(255,212,0,0.07) 0%,transparent 70%)', pointerEvents:'none' }} />
            <div aria-hidden="true" style={{ position:'absolute', bottom:'-40px', left:'-40px', width:'180px', height:'180px', borderRadius:'50%', background:'radial-gradient(circle,rgba(255,255,255,0.03) 0%,transparent 70%)', pointerEvents:'none' }} />

            {/* Eyebrow badge / Logo */}
            <div className="hero-fade-up hero-fade-up-1" style={{ marginBottom:'22px' }}>
              {heroContent.eyebrow && heroContent.eyebrow !== "MedBid Solutions Marketplace" ? (
                <span style={{ display:'inline-flex', alignItems:'center', background:'rgba(255,212,0,0.12)', border:'1.5px solid rgba(255,212,0,0.3)', borderRadius:'999px', padding:'4px 16px', fontSize:'11px', fontWeight:700, color:'#FFD400', letterSpacing:'0.04em', textTransform:'uppercase' }}>
                  {heroContent.eyebrow}
                </span>
              ) : (
                <Link href="/" aria-label="MedBid Solutions" style={{ display:'inline-block' }}>
                  <img
                    src="/medbidsolutions.png"
                    alt="MedBid Solutions"
                    style={{ height:'48px', width:'auto', objectFit:'contain' }}
                  />
                </Link>
              )}
            </div>

            {/* Headline */}
            <h1
              className="hero-fade-up hero-fade-up-2 hero-headline"
              style={{
                fontFamily: "'Inter','Segoe UI',sans-serif",
                fontSize: 'clamp(14px, 4.3vw, 38px)',
                fontWeight: 800,
                lineHeight: 1.15,
                color: '#ffffff',
                margin: '0 0 16px 0',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              {heroContent.headline || (
                <>Online Shopping in Bangladesh, <span style={{ color:'#FFD400' }}>All in One Place</span></>
              )}
            </h1>

            {/* Subcopy */}
            <p
              className="hero-fade-up hero-fade-up-3"
              style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.7)',
                lineHeight: 1.65,
                margin: '0 0 28px 0',
                maxWidth: '100%',
              }}
            >
              {heroContent.subcopy || 'Buy everything — pay Cash on Delivery'}
            </p>

            {/* Live Stats: Ratings, Reviews & Product Count (Animated) */}
            <div className="hero-fade-up hero-fade-up-3 hero-stats-capsule">
              {/* Stat 1: Overall Rating */}
              <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ fontSize: 'clamp(13px, 3.8vw, 18px)', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1 }}>
                    <AnimatedCounter value={4.9} decimals={1} duration={1200} />
                  </span>
                  <div style={{ display: 'flex', gap: '1.5px' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={11} fill="#FFD400" stroke="#FFD400" />
                    ))}
                  </div>
                </div>
                <span style={{ fontSize: 'clamp(8px, 2.2vw, 10px)', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px', whiteSpace: 'nowrap' }}>
                  Overall Rating
                </span>
              </div>

              {/* Divider */}
              <div
                className="hero-stat-divider"
                style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.12)', flexShrink: 0 }}
              />

              {/* Stat 2: Total Reviews */}
              <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                <span style={{ fontSize: 'clamp(13px, 3.8vw, 18px)', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  <AnimatedCounter value={12800} suffix="+" duration={1600} />
                </span>
                <span style={{ fontSize: 'clamp(8px, 2.2vw, 10px)', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px', whiteSpace: 'nowrap' }}>
                  Customer Reviews
                </span>
              </div>

              {/* Divider */}
              <div
                className="hero-stat-divider"
                style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.12)', flexShrink: 0 }}
              />

              {/* Stat 3: Total Products */}
              <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                <span style={{ fontSize: 'clamp(13px, 3.8vw, 18px)', fontWeight: 800, color: '#FFD400', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  <AnimatedCounter value={3500} suffix="+" duration={1800} />
                </span>
                <span style={{ fontSize: 'clamp(8px, 2.2vw, 10px)', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px', whiteSpace: 'nowrap' }}>
                  Verified Products
                </span>
              </div>
            </div>

            {/* Trust pills */}
            <div className="hero-fade-up hero-fade-up-3 hero-trust-row">
              {TRUST_PILLS.map(({ label, sub }) => (
                <div key={label} style={{ display:'flex', flexDirection:'column', gap:'2px', flexShrink: 0 }}>
                  <span style={{ fontSize:'clamp(11px, 3.2vw, 13px)', fontWeight:800, color:'#ffffff', letterSpacing:'0.01em', whiteSpace:'nowrap' }}>{label}</span>
                  <span style={{ fontSize:'clamp(8px, 2.3vw, 10px)', color:'rgba(255,255,255,0.5)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap' }}>{sub}</span>
                </div>
              ))}
            </div>

            {/* Search bar + Shop now button */}
            <div className="hero-fade-up hero-fade-up-4 hero-search-row">
              <form
                onSubmit={handleSubmit}
                style={{
                  display: 'flex',
                  border: '2px solid rgba(255,255,255,0.15)',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  background: '#ffffff',
                  flex: 1,
                  minWidth: 0,
                  maxWidth: '480px',
                  height: '44px',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#FFD400')}
                onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)')}
              >
                <div style={{ display: 'flex', alignItems: 'center', flex: 1, padding: '0 10px', gap: '8px', minWidth: 0 }}>
                  <Search size={14} strokeWidth={2} color="#94a3b8" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={heroContent.searchPlaceholder || 'Search products, brands…'}
                    style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', fontSize: '12px', color: '#0f172a', padding: 0, minWidth: 0 }}
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Search"
                  style={{
                    background: '#FFD400',
                    border: 'none',
                    padding: '0 14px',
                    cursor: 'pointer',
                    color: '#272930',
                    fontWeight: 800,
                    fontSize: '11px',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'background 0.2s',
                    whiteSpace: 'nowrap',
                    height: '100%',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#e6be00')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '#FFD400')}
                >
                  <span className="hidden sm:inline">Search</span>
                  <ArrowRight size={13} strokeWidth={2.5} />
                </button>
              </form>

              {/* Shop now button */}
              <Link
                href="/shop"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: 'transparent',
                  color: '#ffffff',
                  borderRadius: '8px',
                  padding: '0 14px',
                  fontWeight: 700,
                  fontSize: '12px',
                  textDecoration: 'none',
                  border: '2px solid rgba(255,255,255,0.4)',
                  transition: 'background 0.2s, border-color 0.2s, color 0.2s',
                  height: '44px',
                  boxSizing: 'border-box',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.borderColor = '#FFD400';
                  e.currentTarget.style.color = '#FFD400';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
                  e.currentTarget.style.color = '#ffffff';
                }}
              >
                Shop now <ArrowRight size={13} strokeWidth={2.5} />
              </Link>
            </div>

            {/* Popular quick links */}
            {heroQuickLinks.length > 0 && (
              <div className="hero-fade-up hero-fade-up-5 hero-popular-row">
                <span style={{ fontSize:'11px', color:'rgba(255,255,255,0.5)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', flexShrink: 0 }}>Popular:</span>
                {heroQuickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{ fontSize:'11px', color:'rgba(255,255,255,0.85)', textDecoration:'none', padding:'3px 10px', border:'1.5px solid rgba(255,255,255,0.18)', borderRadius:'999px', fontWeight:600, transition:'border-color 0.2s, color 0.2s', whiteSpace:'nowrap', flexShrink: 0 }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor='#FFD400'; e.currentTarget.style.color='#FFD400'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor='rgba(255,255,255,0.18)'; e.currentTarget.style.color='rgba(255,255,255,0.85)'; }}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ══════════════════════════════════════
              CENTER — product showcase carousel
          ══════════════════════════════════════ */}
          <div
            style={{ background:'#fff', borderRadius:'16px', boxShadow:'0 2px 16px rgba(0,0,0,0.06)', display:'flex', flexDirection:'column', overflow:'hidden' }}
          >
            {/* Popular Products header */}
            <div style={{ display:'flex', alignItems:'center', gap:'6px', padding:'12px 16px 10px', borderBottom:'1px solid #f1f5f9' }}>
              <span style={{ fontSize:'11px', fontWeight:800, color:'#0f172a', letterSpacing:'0.06em', textTransform:'uppercase' }}>Popular Products</span>
            </div>

            {/* Product image area */}
            <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'12px', background:'#fff', minHeight:'180px', position:'relative', overflow:'hidden' }}>
              {current?.images?.[0] ? (
                <img
                  key={`${current.id}-${slide}`}
                  src={current.images[0]}
                  alt={current.name}
                  style={{ maxHeight:'160px', maxWidth:'100%', objectFit:'contain', borderRadius:'8px', transition:'opacity 0.35s ease', opacity: dir ? 0 : 1 }}
                />
              ) : (
                <div style={{ width:'120px', height:'120px', borderRadius:'12px', background:'linear-gradient(135deg,#e2e8f0 0%,#cbd5e1 100%)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg width="48" height="48" fill="none" viewBox="0 0 48 48">
                    <rect x="6" y="12" width="36" height="24" rx="4" fill="#94a3b8" opacity=".35"/>
                    <circle cx="24" cy="24" r="8" fill="#94a3b8" opacity=".55"/>
                  </svg>
                </div>
              )}

              {/* Arrows */}
              <button aria-label="Previous" onClick={() => advance('prev')} style={{ position:'absolute', left:'6px', top:'50%', transform:'translateY(-50%)', width:'28px', height:'28px', borderRadius:'50%', background:'#fff', border:'1.5px solid #e2e8f0', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 1px 4px rgba(0,0,0,0.08)', padding:0, transition:'border-color 0.2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#E63946')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
              >
                <ChevronLeft size={14} strokeWidth={2} color="#475569" />
              </button>
              <button aria-label="Next" onClick={() => advance('next')} style={{ position:'absolute', right:'6px', top:'50%', transform:'translateY(-50%)', width:'28px', height:'28px', borderRadius:'50%', background:'#fff', border:'1.5px solid #e2e8f0', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 1px 4px rgba(0,0,0,0.08)', padding:0, transition:'border-color 0.2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#E63946')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
              >
                <ChevronRight size={14} strokeWidth={2} color="#475569" />
              </button>
            </div>

            {/* Dots */}
            <div style={{ display:'flex', justifyContent:'center', gap:'5px', padding:'8px 0', background:'#fff' }}>
              {slides.map((_, i) => (
                <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => goTo(i)} className="hero-dot" style={{ width: i === slide ? '18px' : '6px', height:'6px', borderRadius:'999px', background: i === slide ? '#E63946' : '#cbd5e1', border:'none', padding:0, cursor:'pointer' }} />
              ))}
            </div>

            {/* Product info */}
            <div style={{ padding:'12px 16px 16px' }}>
              <p style={{ fontSize:'12.5px', fontWeight:600, color:'#334155', margin:'0 0 8px 0', lineHeight:1.4, minHeight:'34px' }}>
                {current?.name || 'Featured Product'}
              </p>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span style={{ fontSize:'18px', fontWeight:800, color:'#0f172a' }}>
                  {current?.salePrice ? fmt(current.salePrice) : current?.price ? fmt(current.price) : '৳—'}
                </span>
                <Link
                  href={current?.slug ? `/products/${current.slug}` : '/shop'}
                  aria-label="View product"
                  style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:'34px', height:'34px', borderRadius:'50%', background:'#E63946', color:'#fff', textDecoration:'none', transition:'background 0.2s, transform 0.15s', flexShrink:0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.background='#c0392b'; e.currentTarget.style.transform='scale(1.08)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background='#E63946'; e.currentTarget.style.transform='scale(1)'; }}
                >
                  <ArrowRight size={15} strokeWidth={2.5} />
                </Link>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════
              RIGHT — stacked benefit cards
          ══════════════════════════════════════ */}
          <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            {BENEFIT_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  style={{ flex:1, borderRadius:'16px', padding:'22px 20px', background:card.gradient, display:'flex', flexDirection:'column', justifyContent:'space-between', textDecoration:'none', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', transition:'transform 0.2s, box-shadow 0.2s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.10)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,0.05)'; }}
                >
                  <div>
                    <p style={{ fontSize:'15px', fontWeight:800, color:'#0f172a', lineHeight:1.25, margin:'0 0 6px 0' }}>{card.title}</p>
                    <p style={{ fontSize:'11px', color:'#64748b', margin:0, lineHeight:1.5 }}>{card.sub}</p>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'14px' }}>
                    <span style={{ fontSize:'11px', fontWeight:700, color:card.iconBg, display:'flex', alignItems:'center', gap:'4px' }}>
                      Shop now <ArrowRight size={11} strokeWidth={2.5} />
                    </span>
                    <span style={{ width:'36px', height:'36px', borderRadius:'10px', background:card.iconBg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Icon size={18} strokeWidth={1.75} color="#fff" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Responsive overrides */}
        <style>{`
          @media (max-width: 1100px) {
            .hero-grid { grid-template-columns: 1fr 264px !important; }
            .hero-grid > div:last-child { display: none !important; }
          }
          @media (max-width: 768px) {
            .hero-grid { grid-template-columns: 1fr !important; }
            .hero-grid > div:nth-child(2) { width: 100% !important; }
          }
        `}</style>
      </section>
    </>
  );
}
