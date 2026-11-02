// components/auth/AuthLayout.jsx
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Footer from '@/components/layout/Footer';
import { ShieldCheck, Truck, RotateCcw, ArrowRight } from 'lucide-react';

const AUTH_STYLES = `
  @keyframes authFadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .auth-fade-1 { animation: authFadeUp 0.5s ease both 0.05s; }
  .auth-fade-2 { animation: authFadeUp 0.5s ease both 0.15s; }
  .auth-fade-3 { animation: authFadeUp 0.5s ease both 0.25s; }
  .auth-fade-4 { animation: authFadeUp 0.5s ease both 0.35s; }
`;

const TRUST_PILLS = [
  { label: 'COD',      sub: 'Pay on delivery' },
  { label: 'Verified', sub: 'Sellers only' },
  { label: '7-day',    sub: 'Easy returns' },
];

export default function AuthLayout({ children }) {
  return (
    <div
      className="min-h-screen bg-[#f7f8fa] font-['Inter'] text-black flex flex-col"
      style={{
        backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      <style>{AUTH_STYLES}</style>
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 md:py-16 pt-32 lg:pt-36">
        {/* ── 2-SECTION AUTH FORM CONTAINER ── */}
        <div className="w-full max-w-md md:max-w-4xl lg:max-w-5xl bg-white border-2 border-[#FFD400] rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-[1fr_1.1fr] lg:grid-cols-[440px_1fr]">
          {/* ══════════════════════════════════════
              LEFT SECTION — Hero section design
          ══════════════════════════════════════ */}
          <div
            className="hidden md:flex flex-col justify-between p-8 lg:p-10 relative overflow-hidden bg-[#272930] text-white"
            style={{
              boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.08)',
            }}
          >
            {/* Decorative blobs matching hero */}
            <div aria-hidden="true" style={{ position:'absolute', top:'-60px', right:'-60px', width:'220px', height:'220px', borderRadius:'50%', background:'radial-gradient(circle,rgba(255,212,0,0.08) 0%,transparent 70%)', pointerEvents:'none' }} />
            <div aria-hidden="true" style={{ position:'absolute', bottom:'-50px', left:'-50px', width:'200px', height:'200px', borderRadius:'50%', background:'radial-gradient(circle,rgba(255,255,255,0.04) 0%,transparent 70%)', pointerEvents:'none' }} />
            <div aria-hidden="true" style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize:'20px 20px', pointerEvents:'none' }} />

            {/* Top content */}
            <div style={{ position:'relative', zIndex:1 }}>
              {/* Eyebrow badge */}
              <div className="auth-fade-1" style={{ marginBottom:'20px' }}>
                <span style={{ display:'inline-flex', alignItems:'center', background:'rgba(255,212,0,0.12)', border:'1.5px solid rgba(255,212,0,0.3)', borderRadius:'999px', padding:'4px 16px', fontSize:'10px', fontWeight:700, color:'#FFD400', letterSpacing:'0.06em', textTransform:'uppercase' }}>
                  MedBid Solutions Marketplace
                </span>
              </div>

              {/* Headline */}
              <h2
                className="auth-fade-2"
                style={{ fontFamily:"'Inter','Segoe UI',sans-serif", fontSize:'clamp(24px,2.6vw,34px)', fontWeight:800, lineHeight:1.15, color:'#ffffff', margin:'0 0 12px 0', letterSpacing:'-0.02em' }}
              >
                Online Shopping<br />in Bangladesh,<br /><span style={{ color:'#FFD400' }}>All in One Place</span>
              </h2>

              {/* Subcopy */}
              <p className="auth-fade-3" style={{ fontSize:'13px', color:'rgba(255,255,255,0.7)', lineHeight:1.6, margin:'0 0 24px 0', maxWidth:'380px' }}>
                Buy everything — pay Cash on Delivery
              </p>

              {/* Trust pills */}
              <div className="auth-fade-3" style={{ display:'flex', gap:'20px', flexWrap:'wrap', marginBottom:'28px' }}>
                {TRUST_PILLS.map(({ label, sub }) => (
                  <div key={label} style={{ display:'flex', flexDirection:'column', gap:'2px' }}>
                    <span style={{ fontSize:'13px', fontWeight:800, color:'#ffffff', letterSpacing:'0.01em' }}>{label}</span>
                    <span style={{ fontSize:'10px', color:'rgba(255,255,255,0.5)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>{sub}</span>
                  </div>
                ))}
              </div>

              {/* Feature checkmarks */}
              <div className="auth-fade-4" style={{ display:'flex', flexDirection:'column', gap:'12px', borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:'20px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'12px', color:'rgba(255,255,255,0.85)' }}>
                  <ShieldCheck size={16} color="#FFD400" />
                  <span>100% Genuine &amp; Verified Products</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'12px', color:'rgba(255,255,255,0.85)' }}>
                  <Truck size={16} color="#FFD400" />
                  <span>Fast Nationwide Delivery</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'12px', color:'rgba(255,255,255,0.85)' }}>
                  <RotateCcw size={16} color="#FFD400" />
                  <span>7-Day Hassle-Free Returns</span>
                </div>
              </div>
            </div>

            {/* Bottom CTA */}
            <div style={{ position:'relative', zIndex:1, marginTop:'32px' }}>
              <Link
                href="/shop"
                style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'#FFD400', color:'#272930', borderRadius:'8px', padding:'10px 20px', fontWeight:800, fontSize:'12px', textDecoration:'none', border:'2px solid #FFD400', transition:'background 0.2s', letterSpacing:'0.02em' }}
                onMouseEnter={(e) => { e.currentTarget.style.background='#e6be00'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background='#FFD400'; }}
              >
                Browse Marketplace <ArrowRight size={13} strokeWidth={2.5} />
              </Link>
            </div>
          </div>

          {/* ══════════════════════════════════════
              RIGHT SECTION — Auth form
          ══════════════════════════════════════ */}
          <div className="p-8 sm:p-10 lg:p-12 bg-white flex flex-col justify-center">
            {children}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}