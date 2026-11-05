// components/layout/MobileMenu.jsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';
import { navLinks as defaultNavLinks } from '@/constants/navigation';

function MobileMenuItem({ link, onClose, isOpen, onToggle }) {
  const [openSubAccordion, setOpenSubAccordion] = useState(null);

  if (!link.megaMenu) {
    return (
      <Link
        href={link.href}
        onClick={onClose}
        className="font-['Archivo'] font-extrabold uppercase text-2xl tracking-wide w-full text-left block"
      >
        {link.label}
      </Link>
    );
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex w-full items-center justify-between font-['Archivo'] font-extrabold uppercase text-2xl tracking-wide">
        <Link href={link.href} onClick={onClose} className="flex-1 text-left py-1">
          {link.label}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          className="p-2 -mr-2"
          aria-label={`Toggle ${link.label} menu`}
        >
          <ChevronDown
            size={20}
            className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      <div
        className={`grid transition-all duration-300 ease-in-out w-full ${
          isOpen ? 'grid-rows-[1fr] opacity-100 mt-5' : 'grid-rows-[0fr] opacity-0 mt-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-8 pl-4 pb-2">
            {link.megaMenu.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h4 className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">
                  {column.title}
                </h4>
                <ul className="flex flex-col gap-4">
                  {column.links.map((sublink) => (
                    <li key={sublink.id || sublink.label}>
                      {sublink.isAccordion ? (
                        <div className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => setOpenSubAccordion(openSubAccordion === sublink.id ? null : sublink.id)}
                            className="flex items-center justify-between w-full font-sans text-[13px] tracking-widest uppercase transition text-black/90 hover:text-black text-left"
                          >
                            {sublink.label}
                            <ChevronDown size={14} className={`transition-transform duration-300 ${openSubAccordion === sublink.id ? 'rotate-180' : ''}`} />
                          </button>

                          <div className={`overflow-hidden transition-all duration-300 ${openSubAccordion === sublink.id ? 'max-h-96 mt-4' : 'max-h-0'}`}>
                            <ul className="pl-4 space-y-4 ml-1.5 mb-2">
                              <li key="view-all">
                                <Link
                                  href={sublink.href}
                                  onClick={onClose}
                                  className="font-sans text-[11px] tracking-widest uppercase text-black font-bold block"
                                >
                                  View All {sublink.label}
                                </Link>
                              </li>
                              {sublink.subLinks.map((sub) => (
                                <li key={sub.label}>
                                  <Link
                                    href={sub.href}
                                    onClick={onClose}
                                    className="font-sans text-[11px] tracking-widest uppercase text-black/60 hover:text-black transition block"
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <Link
                          href={sublink.href}
                          onClick={onClose}
                          className="font-sans text-[13px] tracking-widest uppercase transition text-black/90 hover:text-black block"
                        >
                          {sublink.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MobileMenu({ isOpen, onClose, navLinks = defaultNavLinks }) {
  const [openAccordion, setOpenAccordion] = useState(null);
  const { data: session } = useSession();

  const isSignedIn = !!session;
  const isAdmin = session?.user?.role === 'admin';

  const firstName = session?.user?.name ? session.user.name.split(' ')[0] : '';

  // Close accordion when menu closes
  useEffect(() => {
    if (!isOpen) {
      setOpenAccordion(null);
    }
  }, [isOpen]);

  const handleToggle = (label) => {
    setOpenAccordion(openAccordion === label ? null : label);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="fixed inset-0 z-[60] flex flex-col bg-white px-8 py-8 text-black"
        >
          <div className="flex justify-end">
            <button type="button" onClick={onClose} aria-label="Close menu">
              <X size={24} strokeWidth={1.75} />
            </button>
          </div>

          <nav
            className="mt-12 flex w-full flex-1 min-h-0 flex-col items-start gap-6 overflow-y-auto overflow-x-hidden pb-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            data-lenis-prevent="true"
          >
            {isSignedIn && (
              <div className="mb-2 w-full pb-6 border-b border-[#272930]/20">
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/60">Hello,</p>
                <p className="font-['Archivo'] font-extrabold uppercase text-3xl text-black mt-1">{firstName}</p>
              </div>
            )}

            {navLinks.map((link) => (
              <MobileMenuItem
                key={link.label}
                link={link}
                onClose={onClose}
                isOpen={openAccordion === link.label}
                onToggle={() => handleToggle(link.label)}
              />
            ))}

            <div className="mt-4 w-full pt-8 flex flex-col gap-6 border-t border-[#272930]/20">
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="font-sans text-[11px] uppercase tracking-[0.2em] text-black font-bold transition hover:text-[#B58900]"
                >
                  Admin Panel
                </Link>
              )}
              {!isSignedIn && (
                <Link
                  href="/auth/login"
                  onClick={onClose}
                  className="font-sans text-[11px] uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
                >
                  Sign In / Sign Up
                </Link>
              )}
              {isSignedIn && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    signOut({ callbackUrl: '/' });
                  }}
                  className="font-sans text-left text-[11px] uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
                >
                  Log Out
                </button>
              )}
              <Link
                href="/wishlist"
                onClick={onClose}
                className="font-sans text-[11px] uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
              >
                Wishlist
              </Link>
              <Link
                href="/about"
                onClick={onClose}
                className="font-sans text-[11px] uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
              >
                About Us
              </Link>
              <Link
                href="/terms-of-service"
                onClick={onClose}
                className="font-sans text-[11px] uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
              >
                Terms of Service
              </Link>
              <Link
                href="/privacy-policy"
                onClick={onClose}
                className="font-sans text-[11px] uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
              >
                Privacy Policy
              </Link>
            </div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}