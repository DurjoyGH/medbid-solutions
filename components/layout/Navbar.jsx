// components/layout/Navbar.jsx

import { useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Search, Heart, ShoppingBag, Menu, X, LayoutDashboard } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import Logo from '@/components/ui/Logo';
import IconButton from '@/components/ui/IconButton';
import AccountDropdown from '@/components/account/AccountDropdown';
import MobileMenu from './MobileMenu';
import useScrollPosition from '@/hooks/useScrollPosition';
import useNavbar from '@/hooks/useNavbar';
import useCart from '@/hooks/useCart';
import useWishlist from '@/hooks/useWishlist';
import { navLinks } from '@/constants/navigation';

const ANNOUNCEMENT_HEIGHT = 36;

export default function Navbar() {
  const router = useRouter();
  const scrollY = useScrollPosition();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, navData } = useNavbar();
  const { data: session } = useSession();


  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [openCategoryAccordion, setOpenCategoryAccordion] = useState(null);

  const dynamicNavLinks = useMemo(() => {
    if (!navData?.categories?.length && !navData?.brands?.length) return navLinks;
    
    return navLinks.map(link => {
      if (link.label === 'Shop' && link.megaMenu) {
        const megaMenu = link.megaMenu.map(column => {
          if (column.title === 'Shop by Category' && navData.categories?.length) {
            return {
              ...column,
              links: navData.categories.map(cat => ({
                label: cat.name,
                href: `/shop?category=${cat.slug}`,
                isAccordion: cat.subcategories?.length > 0,
                id: `cat-${cat.slug}`,
                subLinks: cat.subcategories?.map(sub => ({
                  label: sub.name,
                  href: `/shop?category=${cat.slug}&type=${encodeURIComponent(sub.name)}`
                }))
              }))
            };
          }
          if (column.title === 'Shop by Brand' && navData.brands?.length) {
            return {
              ...column,
              links: [
                ...navData.brands.slice(0, 6).map(b => ({
                  label: b.name,
                  href: `/shop?brand=${b.slug}`
                })),
                { label: 'Show More...', href: '/shop' }
              ]
            };
          }
          return column;
        });
        return { ...link, megaMenu };
      }
      return link;
    });
  }, [navData]);

  // Cart badge — works for guests (localStorage cart) and signed-in users
  // (/api/cart) alike, see hooks/useCart.js.
  const { itemCount: cartCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();

  const navTop = Math.max(ANNOUNCEMENT_HEIGHT - scrollY, 0);

  const handleSearchClick = () => {
    if (isSearchOpen) {
      if (!searchInputRef.current?.value) {
        setIsSearchOpen(false);
      } else {
        window.location.href = `/search?q=${encodeURIComponent(searchInputRef.current.value)}`;
      }
    } else {
      setIsSearchOpen(true);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      setIsSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(e.target.value.trim())}`);
    }
  };

  const isDarkText = true;
  const paddingClass = 'py-3';
  const bgClass = 'bg-white';
  const textColor = 'text-black';

  return (
    <>
      <header
        style={{ top: navTop }}
        className={`fixed inset-x-0 z-50 transition-colors duration-300 ${bgClass} ${paddingClass} border-b border-[#272930]/20`}
        onMouseLeave={() => setHoveredMenu(null)}
      >
        <div className="relative flex w-full min-h-[40px] md:min-h-[44px] items-center justify-between px-6 lg:px-10">
          <div className="flex flex-1 items-center justify-start">
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label="Open menu"
              className={`xl:hidden transition-colors duration-300 ${textColor}`}
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>

            <nav className="hidden items-center gap-7 xl:flex">



              {dynamicNavLinks.map((link) => (
                <div
                  key={link.label}
                  className="group flex items-center py-8 -my-8"
                  onMouseEnter={() => setHoveredMenu(link.megaMenu ? link.label : null)}
                >
                  <Link
                    href={link.href}
                    className={`relative whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.18em] transition-colors group-hover:text-[#B58900] ${textColor}`}
                  >
                    {link.label}
                    <span
                      className={`absolute left-0 -bottom-2 h-[3px] bg-[#FFD400] transition-all duration-300 ease-out ${
                        hoveredMenu === link.label ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                    />
                  </Link>

                  {link.megaMenu && (
                    <div
                      className={`absolute left-0 top-full w-full bg-white border-b border-[#272930]/20 shadow-2xl transition-all duration-300 ${
                        hoveredMenu === link.label ? 'opacity-100 visible' : 'opacity-0 invisible'
                      }`}
                    >
                      <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10">
                        <div
                          className="grid gap-10"
                          style={{ gridTemplateColumns: `repeat(${link.megaMenu.length}, minmax(0, 1fr))` }}
                        >
                          {link.megaMenu.map((column) => (
                            <div key={column.title}>
                              <h4 className="mb-5 border-b border-[#272930]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#272930]">
                                {column.href ? (
                                  <Link href={column.href} className="hover:text-[#B58900] transition" onClick={() => setHoveredMenu(null)}>
                                    {column.title}
                                  </Link>
                                ) : (
                                  column.title
                                )}
                              </h4>
                              <ul className="space-y-4">
                                {column.links.map((sublink) => (
                                  <li key={sublink.id || sublink.label}>
                                    {sublink.isAccordion ? (
                                      <div className="flex flex-col">
                                        <button
                                          type="button"
                                          onClick={() => setOpenCategoryAccordion(openCategoryAccordion === sublink.id ? null : sublink.id)}
                                          className="flex items-center justify-between w-full text-sm text-black/80 transition hover:text-black text-left"
                                        >
                                          {sublink.label}
                                          <svg className={`w-3.5 h-3.5 transition-transform duration-300 ${openCategoryAccordion === sublink.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 9l-7 7-7-7" /></svg>
                                        </button>

                                        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openCategoryAccordion === sublink.id ? 'max-h-96 mt-3' : 'max-h-0'}`}>
                                          <ul className="pl-3 space-y-3 border-l border-[#272930]/20 ml-1.5 pb-1">
                                            <li key="view-all">
                                              <Link
                                                href={sublink.href}
                                                className="text-[13px] text-black font-bold hover:text-[#B58900] transition block"
                                                onClick={() => setHoveredMenu(null)}
                                              >
                                                View All {sublink.label}
                                              </Link>
                                            </li>
                                            {sublink.subLinks.map((sub) => (
                                              <li key={sub.label}>
                                                <Link
                                                  href={sub.href}
                                                  className="text-[13px] text-black/60 hover:text-black transition block"
                                                  onClick={() => setHoveredMenu(null)}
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
                                        className="text-sm text-black/80 transition hover:text-black block"
                                        onClick={() => setHoveredMenu(null)}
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
                  )}
                </div>
              ))}
            </nav>
          </div>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-shrink-0 justify-center transition-colors duration-300 pointer-events-none">
            <div className="pointer-events-auto">
              <Logo light={!isDarkText} priority />
            </div>
          </div>

          <div className={`flex flex-1 items-center justify-end gap-2 md:gap-4 -mr-2 md:mr-0 transition-colors duration-300 ${textColor}`}>
            {/* Desktop Expanding Search */}
            <div
              className={`relative hidden h-9 items-center transition-all duration-500 ease-out md:flex ${
                isSearchOpen ? 'w-56' : 'w-9'
              }`}
            >
              <div className={`absolute inset-x-0 bottom-1 h-[2px] transition-colors duration-500 ${isSearchOpen ? 'bg-[#272930]' : 'bg-transparent'}`} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="SEARCH PRODUCTS, BRANDS..."
                onBlur={(e) => {
                  if (!e.target.value) setIsSearchOpen(false);
                }}
                onKeyDown={handleSearchKeyDown}
                className={`h-full w-full bg-transparent text-[11px] tracking-[0.1em] transition-opacity duration-300 font-mono ${
                  isSearchOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
                } ${isDarkText ? 'text-black placeholder:text-black/50' : 'text-white placeholder:text-white/50'}`}
                style={{ paddingRight: '36px', border: 'none', outline: 'none', boxShadow: 'none' }}
              />
              <div className="absolute right-0 top-0">
                <IconButton
                  icon={Search}
                  label="Search"
                  onClick={handleSearchClick}
                  onMouseDown={(e) => e.preventDefault()}
                />
              </div>
            </div>

            {/* Mobile Search Trigger */}
            <div className="md:hidden">
              <IconButton icon={Search} label="Search" onClick={() => setIsSearchOpen(true)} />
            </div>

            {/* Account — always reachable here, even after scrolling past the announcement bar */}
            <AccountDropdown />

            <div className="hidden md:block">
              <IconButton icon={Heart} label="Wishlist" href="/wishlist" badge={wishlistCount} />
            </div>
            <IconButton icon={ShoppingBag} label="Bag" href="/bag" badge={cartCount} />
          </div>
        </div>
      </header>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={closeMobileMenu} navLinks={dynamicNavLinks} />

      {/* Mobile Search Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-x-0 top-0 z-[100] flex h-[64px] items-center justify-between bg-white border-b border-[#272930]/20 px-6 shadow-xl md:hidden"
          >
            <div className="flex w-full items-center border-b border-[#272930]/20 pb-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                onMouseDown={(e) => e.preventDefault()}
                className="mr-3 text-black transition hover:text-[#B58900]"
                aria-label="Close search"
              >
                <X size={20} strokeWidth={1.75} />
              </button>
              <input
                id="mobile-search-input"
                autoFocus
                type="text"
                placeholder="SEARCH..."
                onKeyDown={handleSearchKeyDown}
                className="w-full bg-transparent text-sm tracking-widest text-black placeholder:text-black/50 font-mono"
                style={{ border: 'none', outline: 'none', boxShadow: 'none' }}
                onBlur={(e) => {
                  if (!e.target.value) setIsSearchOpen(false);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const val = document.getElementById('mobile-search-input')?.value;
                  if (val?.trim()) {
                    setIsSearchOpen(false);
                    router.push(`/search?q=${encodeURIComponent(val.trim())}`);
                  }
                }}
                onMouseDown={(e) => e.preventDefault()}
                className="ml-3 text-black transition hover:text-[#B58900]"
                aria-label="Submit search"
              >
                <Search size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}