// components/layout/Footer.jsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { footerColumns } from '@/constants/footerLinks';
import { brand } from '@/constants/brand';
import NewsletterSection from '@/components/home/Newsletter/NewsletterSection';

// NOTE: Previously fetched /api/nav/menu (legacy Collection model) to build
// a dynamic "Shop" column. That's dropped for this frontend/mock-data step —
// footerColumns is now fully static, generic category data. Real
// Category-backed querying returns in Step 2 (Database) / Step 3 (Backend).

function FooterColumn({ column }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between border-b border-white/20 py-4 text-left md:hidden"
      >
        <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
          {column.title}
        </h4>
        <ChevronDown
          size={16}
          className={`text-[#FFD400] transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <h4 className="mb-5 hidden border-b border-white/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-white md:block">
        {column.title}
      </h4>

      <div
        className={`grid transition-all duration-300 ease-in-out md:grid-rows-[1fr] md:opacity-100 md:py-0 ${
          isOpen ? 'grid-rows-[1fr] py-4 opacity-100 md:py-0' : 'grid-rows-[0fr] py-0 opacity-0'
        }`}
      >
        <ul className="space-y-3 overflow-hidden">
          {column.links.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="text-sm text-white/70 transition hover:text-[#FFD400]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <>
      <NewsletterSection />
      <footer className="bg-black">
      <div className="mx-auto max-w-[1440px] px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-0 md:grid-cols-3 md:gap-10 lg:grid-cols-6">
          <div className="col-span-1 mb-10 flex flex-col items-center text-center md:col-span-3 md:mb-0 md:items-start md:text-left lg:col-span-1">
            <Logo light className="inline-block" imgClassName="h-12 sm:h-14 md:h-16 lg:h-[60px]" />
            <p className="mt-6 max-w-[220px] font-['Inter'] text-sm leading-relaxed text-white/70">
              {brand.tagline}
            </p>
          </div>

          {footerColumns.map((column) => (
            <FooterColumn key={column.title} column={column} />
          ))}
        </div>
      </div>

      <div className="bg-black py-5 border-t border-white/10">
        <p className="text-center text-[11px] uppercase tracking-[0.18em] text-white/60">
          {brand.copyright}
        </p>
      </div>
    </footer>
    </>
  );
}