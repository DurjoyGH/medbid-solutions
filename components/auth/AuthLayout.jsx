// components/auth/AuthLayout.jsx
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Truck, RotateCcw, ArrowRight } from 'lucide-react';
import Layout from '@/components/layout/Layout';

const TRUST_PILLS = [
  { label: 'COD', sub: 'Pay on delivery' },
  { label: 'Verified', sub: 'Sellers only' },
  { label: '7-day', sub: 'Easy returns' },
];

const FEATURES = [
  { icon: ShieldCheck, text: '100% Genuine & Verified Products' },
  { icon: Truck, text: 'Fast Nationwide Delivery' },
  { icon: RotateCcw, text: '7-Day Hassle-Free Returns' },
];

export default function AuthLayout({ children }) {
  return (
    <Layout mainClassName="bg-mist">
      <div className="container-page flex justify-center py-8 sm:py-14">
        <div className="grid w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-ink/5 md:max-w-4xl md:grid-cols-[1fr_1.05fr] lg:max-w-5xl">
          <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white md:flex lg:p-12">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-signal/[0.08] blur-2xl" />

            <div className="relative">
              <Link href="/" aria-label="MedBid Solutions home" className="inline-block rounded-md">
                <Image src="/medbidsolutions.png" alt="MedBid Solutions" width={192} height={48} className="h-11 w-auto" />
              </Link>
              <p className="heading-display mt-10 text-[34px] text-white lg:text-[40px]">Online Shopping in Bangladesh, All in One Place</p>
              <p className="mt-4 text-[15px] text-white/65">Buy everything — pay Cash on Delivery</p>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {TRUST_PILLS.map(({ label, sub }) => (
                  <li key={label} className="flex items-center gap-2 text-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                    <span className="font-semibold">{label}</span>
                    <span className="text-white/55">{sub}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-12">
              <ul className="space-y-3 border-t border-white/10 pt-6">
                {FEATURES.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-sm text-white/85">
                    <Icon size={17} className="shrink-0 text-signal" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
              <Link href="/shop" className="btn btn-signal mt-8">
                Browse Marketplace <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">{children}</div>
        </div>
      </div>
    </Layout>
  );
}
