// components/home/Brands/BrandsSection.jsx
'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import SectionTitle from '../shared/SectionTitle';
import { brands } from '@/data/home/brandsData';

// Duplicate the list so the loop feels seamless
const ticker = [...brands, ...brands];

export default function BrandsSection() {
  return (
    <section className="bg-white py-16 border-b-2 border-black overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="mx-auto max-w-xl">
          <SectionTitle eyebrow="Trusted Brands" title="Shop by Brand" align="center" />
        </div>
      </div>

      {/* Marquee wrapper — no side padding so cards bleed to viewport edges */}
      <div className="relative mt-10">
        {/* Left fade */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r from-white to-transparent" />
        {/* Right fade */}
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-white to-transparent" />

        <motion.div
          className="flex gap-4"
          animate={{ x: ['0%', '-50%'] }}
          transition={{
            duration: 28,
            ease: 'linear',
            repeat: Infinity,
          }}
          style={{ width: 'max-content' }}
        >
          {ticker.map((brand, i) => (
            <Link
              key={`${brand.id}-${i}`}
              href={`/shop?brand=${brand.id}`}
              className="group flex h-20 w-[180px] flex-shrink-0 items-center justify-center border-2 border-black/10 px-6 transition-colors duration-200 hover:border-[#FFD400] hover:bg-[#FFD400]/5"
            >
              <span className="font-['Archivo'] font-extrabold text-sm tracking-[0.08em] text-black/50 transition-colors duration-200 group-hover:text-black">
                {brand.name}
              </span>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
