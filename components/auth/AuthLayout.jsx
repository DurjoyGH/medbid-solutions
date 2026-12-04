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

/**
 * The yellow shapes in two corners of the page, traced from the design (drawn at 1728px wide):
 * a wave from the top left, and a pale and a strong layer rising from the bottom right.
 */
function PageCorners() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 197 117" preserveAspectRatio="none" className="absolute left-0 top-0 aspect-[197/117] w-[clamp(110px,11.4vw,197px)]">
        <path d="M0 0 H197 C 175 30, 140 45, 100 62 C 60 79, 25 95, 0 117 Z" fill="#ffce02" />
      </svg>
      <svg viewBox="0 0 310 177" preserveAspectRatio="none" className="absolute bottom-0 right-0 aspect-[310/177] w-[clamp(170px,17.9vw,310px)]">
        <path d="M0 177 C 40 168, 110 150, 150 116 C 200 60, 250 15, 310 0 V177 Z" fill="#fee67e" />
        <path d="M87 177 C 115 160, 140 135, 166 102 C 200 60, 250 15, 310 0 V177 Z" fill="#fece03" />
      </svg>
    </div>
  );
}

function WelcomePanel() {
  return (
    <div className="relative isolate hidden min-w-0 flex-col overflow-hidden bg-ink px-10 pb-[68px] pt-9 text-white lg:flex xl:px-[46px]">
      {/* A lighter sweep across the top right corner, and a yellow wave at the bottom left. */}
      <svg aria-hidden="true" viewBox="0 0 400 320" preserveAspectRatio="none" className="pointer-events-none absolute -right-px -top-px -z-10 h-[27%] w-[30%]">
        <path d="M150 0 H400 V320 C 360 250, 330 170, 290 110 C 255 58, 210 22, 150 0 Z" fill="#ffffff" fillOpacity="0.045" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 320 70" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-px -left-px -z-10 h-[46px] w-[47%]">
        <path d="M0 0 C 70 2, 150 18, 215 40 C 260 55, 295 64, 320 70 H0 Z" className="fill-signal" />
      </svg>

      <Link href="/" aria-label="MedBid Solutions home" className="-ml-1.5 inline-flex w-fit rounded-md">
        <Image src="/medbidsolutions.png" alt="MedBid Solutions" width={162} height={40} className="h-10 w-auto" priority />
      </Link>

      <p className="heading-display mt-6 max-w-[24rem] text-[clamp(1.875rem,2.75vw,2.5rem)] leading-[1.12] text-white">
        Online Shopping in Bangladesh, All in{' '}
        <span className="relative inline-block whitespace-nowrap text-signal">
          One Place.
          <svg aria-hidden="true" viewBox="0 0 240 12" preserveAspectRatio="none" className="absolute -bottom-2.5 left-0.5 h-2.5 w-[96%]">
            <path d="M2 9 C 70 2, 160 1, 238 6" className="stroke-signal" strokeWidth="4" strokeLinecap="round" fill="none" />
          </svg>
        </span>
      </p>
      <p className="mt-7 text-[15px] text-white/85">Buy everything — pay Cash on Delivery</p>

      <ul className="mt-9 space-y-3.5">
        {TRUST_POINTS.map(({ icon: Icon, label, sub }) => (
          <li key={label} className="flex items-center gap-3 text-[15px]">
            <Icon size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-signal" />
            <span className="font-bold">{label}</span>
            <span className="text-white/80">{sub}</span>
          </li>
        ))}
      </ul>

      <Link href="/shop" className="btn btn-signal mt-9 h-12 w-fit rounded-[10px] px-5 text-[15px] font-bold">
        Browse Marketplace <ArrowRight size={17} strokeWidth={2.25} aria-hidden="true" />
      </Link>

      {/* Shown from "xl" up, where the panel is wide enough to keep it clear of the text and button. */}
      <Image
        src="/illustrations/shopping-cart.webp"
        alt=""
        aria-hidden="true"
        width={640}
        height={732}
        sizes="240px"
        className="pointer-events-none absolute bottom-10 right-[18px] -z-10 hidden h-auto w-[clamp(170px,40%,230px)] select-none xl:block"
      />
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    // The sign-in area fills the screen under the header (36px notice bar + 64px header), so the
    // page below only starts after a scroll; the corner shapes sit in the corners of the screen.
    <Layout mainClassName="bg-[#f8f8fa]" phoneBar="none">
      <div className="relative flex min-h-[calc(100svh-100px)] items-center">
      <PageCorners />
      <div className="container-page relative flex justify-center py-6 sm:py-10 lg:py-5">
        <div style={cardFont} className={`${poppins.className} auth-card-fit grid w-full max-w-[520px] overflow-hidden rounded-[24px] bg-white shadow-[0_30px_70px_-30px_rgb(39_41_48/0.35)] ring-1 ring-ink/[0.06] lg:max-w-[1080px] lg:grid-cols-2`}>
          <WelcomePanel />
          <div className="flex min-w-0 flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 lg:pb-8 lg:pl-12 lg:pr-11 lg:pt-7">{children}</div>
        </div>
      </div>
      </div>
    </Layout>
  );
}
