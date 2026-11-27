// components/layout/Footer.jsx
import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { FaInstagram, FaFacebookF, FaPinterestP, FaTiktok } from 'react-icons/fa';
import Logo from '@/components/ui/Logo';
import { footerColumns } from '@/constants/footerLinks';
import { brand } from '@/constants/brand';
import NewsletterSection from '@/components/home/Newsletter/NewsletterSection';
import usePublicSettings from '@/hooks/usePublicSettings';

const socialLinks = [
  { icon: FaInstagram, label: 'Instagram', href: 'https://www.instagram.com/' },
  { icon: FaFacebookF, label: 'Facebook', href: 'https://www.facebook.com/' },
  { icon: FaPinterestP, label: 'Pinterest', href: 'https://www.pinterest.com/' },
  { icon: FaTiktok, label: 'TikTok', href: 'https://www.tiktok.com/' },
];

function FooterLink({ link }) {
  if (link.href === '#') return <span className="text-sm text-white/65">{link.label}</span>;
  const external = link.href.startsWith('mailto:') || link.href.startsWith('tel:');
  const cls = 'inline-block py-0.5 [overflow-wrap:anywhere] text-sm text-white/65 transition-colors hover:text-signal';
  return external ? (
    <a href={link.href} className={cls} translate="no">
      {link.label}
    </a>
  ) : (
    <Link href={link.href} className={cls}>
      {link.label}
    </Link>
  );
}

function FooterColumn({ column }) {
  const [isOpen, setIsOpen] = useState(false);
  const id = `footer-${column.title.toLowerCase().replace(/\W+/g, '-')}`;

  return (
    <div className="border-b border-white/10 md:border-0">
      <h2 className="text-sm font-semibold text-white">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-controls={id}
          className="flex min-h-12 w-full items-center justify-between text-left md:hidden"
        >
          {column.title}
          <ChevronDown size={18} aria-hidden="true" className={`text-signal transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        <span className="hidden md:block">{column.title}</span>
      </h2>

      <div id={id} className={`grid transition-[grid-template-rows] duration-200 md:grid-rows-[1fr] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <ul className="space-y-2 overflow-hidden pb-1 md:mt-4 [&>li:last-child]:pb-4 md:[&>li:last-child]:pb-0">
          {column.links.map((link) => (
            <li key={link.label}>
              <FooterLink link={link} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The "Get in Touch" column comes from Admin > Settings once loaded. */
function withStoreContact(columns, settings) {
  if (!settings) return columns;
  const links = [
    { label: settings.supportEmail, href: `mailto:${settings.supportEmail}` },
    { label: settings.supportPhone, href: `tel:${settings.supportPhone.replace(/[^+\d]/g, '')}` },
    { label: settings.address, href: '#' },
  ];
  return columns.map((column) => (column.title === 'Get in Touch' ? { ...column, links } : column));
}

export default function Footer() {
  const settings = usePublicSettings();

  return (
    <>
      <NewsletterSection />
      <footer className="bg-ink text-white">
        <div className="container-page grid gap-10 py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,3fr)] lg:gap-16 lg:py-16">
          <div>
            <Logo imgClassName="!h-11" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">{brand.tagline}</p>
            <ul className="mt-6 flex gap-2">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-colors hover:border-signal hover:text-signal"
                  >
                    <Icon size={15} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-1 md:grid-cols-3 md:gap-8 xl:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.5fr)]">
            {withStoreContact(footerColumns, settings).map((column) => (
              <FooterColumn key={column.title} column={column} />
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10">
          <p className="container-page py-5 text-center text-xs text-white/50 sm:text-left">{settings ? `© ${new Date().getFullYear()} ${settings.storeName}. All rights reserved.` : brand.copyright}</p>
        </div>
      </footer>
    </>
  );
}
