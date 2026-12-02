// components/layout/Navbar.jsx
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Search, Heart, ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import IconButton from '@/components/ui/IconButton';
import AccountDropdown from '@/components/account/AccountDropdown';
import MobileTabBar from './MobileTabBar';
import MobileMenu from './MobileMenu';
import useNavbar from '@/hooks/useNavbar';
import useCart from '@/hooks/useCart';
import useWishlist from '@/hooks/useWishlist';
import { navLinks } from '@/constants/navigation';

function buildNavLinks(navData) {
  if (!navData?.categories?.length && !navData?.brands?.length) return navLinks;

  return navLinks.map((link) => {
    if (link.label !== 'Shop' || !link.megaMenu) return link;
    const megaMenu = link.megaMenu.map((column) => {
      if (column.title === 'Shop by Category' && navData.categories?.length) {
        return {
          ...column,
          links: navData.categories.map((cat) => ({
            label: cat.name,
            href: `/shop?category=${cat.slug}`,
            isAccordion: cat.subcategories?.length > 0,
            id: `cat-${cat.slug}`,
            subLinks: cat.subcategories?.map((sub) => ({
              label: sub.name,
              href: `/shop?category=${cat.slug}&type=${encodeURIComponent(sub.name)}`,
            })),
          })),
        };
      }
      if (column.title === 'Shop by Brand' && navData.brands?.length) {
        return {
          ...column,
          links: [
            ...navData.brands.slice(0, 6).map((b) => ({ label: b.name, href: `/shop?brand=${b.slug}` })),
            { label: 'Show More...', href: '/shop' },
          ],
        };
      }
      return column;
    });
    return { ...link, megaMenu };
  });
}

function isLinkActive(router, href) {
  const [path, query] = href.split('?');
  if (path === '/') return router.pathname === '/';
  if (!router.pathname.startsWith(path)) return false;
  // "Deals" and "Shop" share /shop — tell them apart by the deals flag.
  // Query params only exist after hydration on statically generated pages,
  // so read them once the router is ready to avoid a hydration mismatch.
  const wantsDeals = Boolean(query?.includes('deals=true'));
  const hasDeals = router.isReady && router.query.deals === 'true';
  return path === '/shop' ? wantsDeals === hasDeals : true;
}

function MegaMenu({ link, onNavigate }) {
  const [openCategory, setOpenCategory] = useState(null);

  return (
    <div className="container-page grid gap-10 py-10" style={{ gridTemplateColumns: `repeat(${link.megaMenu.length}, minmax(0, 1fr))` }}>
      {link.megaMenu.map((column) => (
        <div key={column.title}>
          <p className="mb-4 border-b border-ink/10 pb-3 text-[13px] font-semibold text-ink/55">{column.title}</p>
          <ul className="space-y-1">
            {column.links.map((sublink) => (
              <li key={sublink.id || sublink.label}>
                {sublink.isAccordion ? (
                  <div>
                    <button
                      type="button"
                      aria-expanded={openCategory === sublink.id}
                      onClick={() => setOpenCategory(openCategory === sublink.id ? null : sublink.id)}
                      className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[15px] text-ink/85 transition-colors hover:bg-mist hover:text-ink"
                    >
                      {sublink.label}
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className={`text-ink/45 transition-transform duration-200 ${openCategory === sublink.id ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-200 ${openCategory === sublink.id ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <ul className="ml-3 space-y-0.5 overflow-hidden border-l-2 border-signal pl-3">
                        <li className="pt-1">
                          <Link href={sublink.href} onClick={onNavigate} className="block rounded-md px-2 py-1 text-sm font-semibold text-ink hover:bg-mist">
                            View All {sublink.label}
                          </Link>
                        </li>
                        {sublink.subLinks?.map((sub) => (
                          <li key={sub.label}>
                            <Link href={sub.href} onClick={onNavigate} className="block rounded-md px-2 py-1 text-sm text-ink/65 hover:bg-mist hover:text-ink">
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <Link href={sublink.href} onClick={onNavigate} className="block rounded-md px-2 py-1.5 text-[15px] text-ink/85 transition-colors hover:bg-mist hover:text-ink">
                    {sublink.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Navbar({ tabBar = true }) {
  const router = useRouter();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, navData } = useNavbar();
  const [openMenu, setOpenMenu] = useState(null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  // Transparent at the top so the header sits on the page/hero background;
  // solid once the page scrolls. Only re-renders when the threshold flips.
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const mobileInputRef = useRef(null);

  const dynamicNavLinks = useMemo(() => buildNavLinks(navData), [navData]);

  // Cart badge works for guests (localStorage) and signed-in users (/api/cart).
  const { itemCount: cartCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();

  const submitSearch = (e) => {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get('q')?.toString().trim();
    if (!value) return;
    setIsMobileSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(value)}`);
  };

  const openMobileSearch = () => {
    setIsMobileSearchOpen(true);
    requestAnimationFrame(() => mobileInputRef.current?.focus());
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-200 ${
          scrolled || openMenu ? 'bg-white/90 shadow-[0_10px_30px_-18px_rgb(39_41_48/0.35)] backdrop-blur-md' : 'bg-transparent'
        }`}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="container-page relative flex h-16 items-center gap-2 max-[359px]:gap-0.5 sm:gap-4">
          <div className="-ml-2.5 flex items-center xl:hidden">
            <IconButton icon={Menu} label="Open menu" onClick={toggleMobileMenu} size={22} />
          </div>

          {/* On a phone the logo sits in the middle, between the menu and the search button. */}
          <Logo priority className="shrink-0 max-md:absolute max-md:left-1/2 max-md:top-1/2 max-md:-translate-x-1/2 max-md:-translate-y-1/2" imgClassName="!h-11 max-[359px]:!h-9 md:!h-10" />

          <nav aria-label="Main" className="ml-10 hidden items-center gap-7 xl:flex">
            {dynamicNavLinks.map((link) => {
              const active = isLinkActive(router, link.href);
              return (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(link.megaMenu ? link.label : null)}
                  onFocus={() => setOpenMenu(link.megaMenu ? link.label : null)}
                >
                  <Link
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    aria-haspopup={link.megaMenu ? 'true' : undefined}
                    aria-expanded={link.megaMenu ? openMenu === link.label : undefined}
                    className={`group relative flex h-16 items-center gap-1 whitespace-nowrap text-[15px] transition-colors ${active ? 'font-semibold text-ink' : 'text-ink/65 hover:text-ink'}`}
                    onKeyDown={(e) => e.key === 'Escape' && setOpenMenu(null)}
                  >
                    {link.label}
                    {link.megaMenu ? (
                      <ChevronDown size={15} aria-hidden="true" className={`transition-transform duration-200 ${openMenu === link.label ? 'rotate-180' : ''}`} />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-[13px] h-[3px] origin-left rounded-full bg-signal transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100 ${
                        active || openMenu === link.label ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </Link>
                </div>
              );
            })}
          </nav>

          <form role="search" onSubmit={submitSearch} className="ml-auto hidden w-full max-w-md md:block xl:ml-10 xl:max-w-none xl:flex-1">
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <div className="group relative">
              <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
              <input
                id="site-search"
                name="q"
                type="search"
                defaultValue={router.pathname === '/search' && typeof router.query.q === 'string' ? router.query.q : ''}
                key={router.query.q || 'empty'}
                placeholder="Search products, brands…"
                autoComplete="off"
                enterKeyHint="search"
                className="h-11 w-full rounded-full !border !border-ink/10 bg-white pl-10 pr-24 shadow-lift text-sm text-ink placeholder:text-ink/45 transition-[background-color,border-color,box-shadow] focus:!border-ink/40 focus:bg-white"
              />
              <button type="submit" className="btn btn-primary btn-sm absolute right-1 top-1/2 h-9 -translate-y-1/2 rounded-full px-4">
                Search
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1.5 max-[399px]:gap-1 max-[359px]:gap-0.5 sm:gap-2 md:ml-4">
            <div className="-mr-2.5 md:hidden">
              <IconButton icon={Search} label="Search" onClick={openMobileSearch} size={22} />
            </div>
            {/* On a phone these live in the floating bar at the bottom instead. */}
            <div className="hidden md:contents">
              <AccountDropdown />
              <IconButton variant="round" icon={Heart} label="Wishlist" href="/wishlist" badge={wishlistCount} />
              <IconButton variant="round" icon={ShoppingBag} label="Bag" href="/bag" badge={cartCount} />
            </div>
          </div>
        </div>

        {dynamicNavLinks.map((link) =>
          link.megaMenu ? (
            <div
              key={link.label}
              className={`absolute inset-x-0 top-full hidden border-b border-ink/10 bg-white shadow-pop transition-[opacity,visibility] duration-200 xl:block ${
                openMenu === link.label ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
              onKeyDown={(e) => e.key === 'Escape' && setOpenMenu(null)}
            >
              <MegaMenu link={link} onNavigate={() => setOpenMenu(null)} />
            </div>
          ) : null
        )}

        {isMobileSearchOpen ? (
          <div className="absolute inset-x-0 top-0 z-10 flex h-16 items-center border-b border-ink/10 bg-white md:hidden">
            <form role="search" onSubmit={submitSearch} className="container-page flex items-center gap-2">
              <label htmlFor="mobile-search" className="sr-only">
                Search products
              </label>
              <div className="relative flex-1">
                <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
                <input
                  ref={mobileInputRef}
                  id="mobile-search"
                  name="q"
                  type="search"
                  placeholder="Search products, brands…"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-11 w-full rounded-full bg-mist pl-10 pr-4 text-base text-ink placeholder:text-ink/45"
                />
              </div>
              <IconButton icon={X} label="Close search" onClick={() => setIsMobileSearchOpen(false)} />
            </form>
          </div>
        ) : null}
      </header>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={closeMobileMenu} navLinks={dynamicNavLinks} wishlistCount={wishlistCount} />

      {/* Outside the header: its blur would otherwise hold a fixed bar inside it. */}
      {tabBar ? <MobileTabBar cartCount={cartCount} wishlistCount={wishlistCount} /> : null}
    </>
  );
}
