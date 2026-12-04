// components/auth/AuthLayout.jsx — the frame of every sign-in page: a dark welcome panel on the
// left (from "lg" up) and the form on the right, in one card on a light page with yellow corners.
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package, RotateCcw, ShieldCheck } from 'lucide-react';
import { Poppins } from 'next/font/google';
import Layout from '@/components/layout/Layout';

// The sign-in card uses the rounder Poppins of its design; the rest of the site keeps its fonts.
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' });
const cardFont = { '--font-sans': poppins.style.fontFamily, '--font-display': poppins.style.fontFamily };

const TRUST_POINTS = [
  { icon: Package, label: 'COD', sub: 'Pay on delivery' },
  { icon: ShieldCheck, label: 'Verified', sub: 'Sellers only' },
  { icon: RotateCcw, label: '7-day', sub: 'Easy returns' },
];

/** The soft yellow shapes in two corners of the page. */
function PageCorners() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 200 120" preserveAspectRatio="none" className="absolute left-0 top-0 h-20 w-32 sm:h-[120px] sm:w-[200px]">
        <path d="M0 0 H200 C 160 30, 120 50, 70 78 C 40 95, 18 108, 0 120 Z" className="fill-signal" />
      </svg>
      <svg viewBox="0 0 320 180" preserveAspectRatio="none" className="absolute bottom-0 right-0 h-28 w-44 sm:h-[180px] sm:w-[320px]">
        <path d="M320 0 V180 H0 C 70 160, 140 130, 205 85 C 250 52, 285 22, 320 0 Z" className="fill-signal" />
        <path d="M320 34 V180 H70 C 140 165, 205 135, 255 95 C 285 70, 305 52, 320 34 Z" className="fill-signal-hover" opacity="0.55" />
      </svg>
    </div>
  );
}

function WelcomePanel() {
  return (
    <div className="relative isolate hidden min-w-0 flex-col overflow-hidden bg-ink px-12 pb-[92px] pt-[54px] text-white lg:flex xl:px-[60px]">
      {/* A lighter sweep across the top right corner, and a yellow wave at the bottom left. */}
      <svg aria-hidden="true" viewBox="0 0 400 320" preserveAspectRatio="none" className="pointer-events-none absolute -right-px -top-px -z-10 h-[27%] w-[30%]">
        <path d="M150 0 H400 V320 C 360 250, 330 170, 290 110 C 255 58, 210 22, 150 0 Z" fill="#ffffff" fillOpacity="0.045" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 320 70" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-px -left-px -z-10 h-[62px] w-[47%]">
        <path d="M0 0 C 70 2, 150 18, 215 40 C 260 55, 295 64, 320 70 H0 Z" className="fill-signal" />
      </svg>

      <Link href="/" aria-label="MedBid Solutions home" className="-ml-2 inline-flex w-fit rounded-md">
        <Image src="/medbidsolutions.png" alt="MedBid Solutions" width={210} height={52} className="h-[52px] w-auto" priority />
      </Link>

      <p className="heading-display mt-9 max-w-[30rem] text-[clamp(2.25rem,3.6vw,3.2rem)] leading-[1.12] text-white">
        Online Shopping in Bangladesh, All in{' '}
        <span className="relative inline-block whitespace-nowrap text-signal">
          One Place.
          <svg aria-hidden="true" viewBox="0 0 240 12" preserveAspectRatio="none" className="absolute -bottom-3 left-0.5 h-3 w-[96%]">
            <path d="M2 9 C 70 2, 160 1, 238 6" className="stroke-signal" strokeWidth="4" strokeLinecap="round" fill="none" />
          </svg>
        </span>
      </p>
      <p className="mt-10 text-[18.5px] text-white/85">Buy everything — pay Cash on Delivery</p>

      <ul className="mt-[58px] space-y-[19.5px]">
        {TRUST_POINTS.map(({ icon: Icon, label, sub }) => (
          <li key={label} className="flex items-center gap-3.5 text-[18.5px]">
            <Icon size={30} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-signal" />
            <span className="font-bold">{label}</span>
            <span className="text-white/80">{sub}</span>
          </li>
        ))}
      </ul>

      <Link href="/shop" className="btn btn-signal mt-[54px] h-14 w-fit rounded-xl px-[22px] text-[17.5px] font-bold">
        Browse Marketplace <ArrowRight size={20} strokeWidth={2.25} aria-hidden="true" />
      </Link>

      {/* Shown from "xl" up, where the panel is wide enough to keep it clear of the text and button. */}
      <Image
        src="/illustrations/shopping-cart.webp"
        alt=""
        aria-hidden="true"
        width={640}
        height={732}
        sizes="300px"
        className="pointer-events-none absolute bottom-[52px] right-[22px] -z-10 hidden h-auto w-[clamp(200px,42%,290px)] select-none xl:block"
      />
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    <Layout mainClassName="relative bg-[#f7f7f8]" phoneBar="none">
      <PageCorners />
      <div className="container-page relative flex justify-center py-8 sm:py-14 lg:py-[62px]">
        <div style={cardFont} className={`${poppins.className} grid w-full max-w-[560px] overflow-hidden rounded-[28px] bg-white shadow-[0_30px_70px_-30px_rgb(39_41_48/0.35)] ring-1 ring-ink/[0.06] lg:max-w-[1288px] lg:grid-cols-2`}>
          <WelcomePanel />
          <div className="flex min-w-0 flex-col justify-center px-6 py-9 sm:px-12 sm:py-12 lg:pb-[51px] lg:pl-[62px] lg:pr-[55px] lg:pt-[32px]">{children}</div>
        </div>
      </div>
    </Layout>
  );
}
