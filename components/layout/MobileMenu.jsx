// components/layout/MobileMenu.jsx
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, ChevronDown, Heart, LogIn, LogOut, LayoutDashboard, Info, FileText, Shield } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';
import Logo from '@/components/ui/Logo';
import { navLinks as defaultNavLinks } from '@/constants/navigation';

function Disclosure({ open, children }) {
  return (
    <div className={`grid transition-[grid-template-rows] duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

function MobileMenuItem({ link, onClose, isOpen, onToggle }) {
  const [openSub, setOpenSub] = useState(null);

  if (!link.megaMenu) {
    return (
      <Link href={link.href} onClick={onClose} className="flex h-12 items-center font-display text-xl font-extrabold tracking-tight text-ink">
        {link.label}
      </Link>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <Link href={link.href} onClick={onClose} className="flex h-12 flex-1 items-center font-display text-xl font-extrabold tracking-tight text-ink">
          {link.label}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${link.label} menu`}
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-mist"
        >
          <ChevronDown size={20} aria-hidden="true" className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <Disclosure open={isOpen}>
        <div className="space-y-6 pb-4 pt-2">
          {link.megaMenu.map((column) => (
            <div key={column.title}>
              <p className="mb-2 text-[13px] font-semibold text-ink/50">{column.title}</p>
              <ul className="space-y-0.5">
                {column.links.map((sublink) => (
                  <li key={sublink.id || sublink.label}>
                    {sublink.isAccordion ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={openSub === sublink.id}
                          onClick={() => setOpenSub(openSub === sublink.id ? null : sublink.id)}
                          className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-[15px] text-ink/85 hover:bg-mist"
                        >
                          {sublink.label}
                          <ChevronDown size={16} aria-hidden="true" className={`text-ink/45 transition-transform ${openSub === sublink.id ? 'rotate-180' : ''}`} />
                        </button>
                        <Disclosure open={openSub === sublink.id}>
                          <ul className="mb-2 ml-4 border-l-2 border-signal pl-3">
                            <li>
                              <Link href={sublink.href} onClick={onClose} className="flex min-h-10 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-mist">
                                View All {sublink.label}
                              </Link>
                            </li>
                            {sublink.subLinks?.map((sub) => (
                              <li key={sub.label}>
                                <Link href={sub.href} onClick={onClose} className="flex min-h-10 items-center rounded-lg px-2 text-sm text-ink/65 hover:bg-mist hover:text-ink">
                                  {sub.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </Disclosure>
                      </>
                    ) : (
                      <Link href={sublink.href} onClick={onClose} className="flex min-h-11 items-center rounded-lg px-3 text-[15px] text-ink/85 hover:bg-mist">
                        {sublink.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Disclosure>
    </div>
  );
}

const SECONDARY_LINKS = [
  { label: 'About Us', href: '/about', icon: Info },
  { label: 'Terms of Service', href: '/terms-of-service', icon: FileText },
  { label: 'Privacy Policy', href: '/privacy-policy', icon: Shield },
];

export default function MobileMenu({ isOpen, onClose, navLinks = defaultNavLinks, wishlistCount = 0 }) {
  const [openAccordion, setOpenAccordion] = useState(null);
  const { data: session } = useSession();

  const isSignedIn = !!session;
  const isAdmin = session?.user?.role === 'admin';
  const firstName = session?.user?.name ? session.user.name.split(' ')[0] : '';

  useEffect(() => {
    if (!isOpen) {
      setOpenAccordion(null);
      return undefined;
    }
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const rowClass = 'flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] text-ink/80 transition-colors hover:bg-mist hover:text-ink';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <motion.div
            className="absolute inset-0 bg-ink/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-white shadow-pop"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/10 px-5">
              <Logo imgClassName="!h-7" onClick={onClose} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-mist"
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain px-5 pb-8 safe-bottom" data-lenis-prevent="true">
              {isSignedIn && (
                <div className="mt-5 rounded-xl bg-ink px-4 py-4 text-white">
                  <p className="text-[13px] text-white/60">Hello,</p>
                  <p className="font-display text-2xl font-extrabold tracking-tight">{firstName}</p>
                </div>
              )}

              <div className="mt-4 divide-y divide-ink/10">
                {navLinks.map((link) => (
                  <MobileMenuItem
                    key={link.label}
                    link={link}
                    onClose={onClose}
                    isOpen={openAccordion === link.label}
                    onToggle={() => setOpenAccordion(openAccordion === link.label ? null : link.label)}
                  />
                ))}
              </div>

              <div className="mt-6 space-y-0.5 border-t border-ink/10 pt-5">
                {isAdmin && (
                  <Link href="/admin" onClick={onClose} className={`${rowClass} font-semibold text-ink`}>
                    <LayoutDashboard size={18} aria-hidden="true" /> Admin Panel
                  </Link>
                )}
                {!isSignedIn && (
                  <Link href="/auth/login" onClick={onClose} className={`${rowClass} font-semibold text-ink`}>
                    <LogIn size={18} aria-hidden="true" /> Sign In / Sign Up
                  </Link>
                )}
                <Link href="/wishlist" onClick={onClose} className={rowClass}>
                  <Heart size={18} aria-hidden="true" /> Wishlist
                  {wishlistCount > 0 ? <span className="tabular ml-auto rounded-full bg-signal px-2 py-0.5 text-xs font-bold text-ink">{wishlistCount}</span> : null}
                </Link>
                {SECONDARY_LINKS.map(({ label, href, icon: Icon }) => (
                  <Link key={href} href={href} onClick={onClose} className={rowClass}>
                    <Icon size={18} aria-hidden="true" /> {label}
                  </Link>
                ))}
                {isSignedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      signOut({ callbackUrl: '/' });
                    }}
                    className={`${rowClass} w-full text-left`}
                  >
                    <LogOut size={18} aria-hidden="true" /> Log Out
                  </button>
                )}
              </div>
            </nav>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
