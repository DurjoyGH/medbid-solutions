// components/layout/MobileTabBar.jsx — the floating bar at the bottom of a phone screen:
// Home, Bag, Wishlist, Orders and Account. Not shown from "md" (768px) up, nor on the sign-in
// pages, nor on a product page, which has its own Buy Now bar in this place.
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { Heart, House, Package, ShoppingBag, User } from 'lucide-react';

const starts = (path, ...prefixes) => prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

export default function MobileTabBar({ cartCount = 0, wishlistCount = 0 }) {
  const { pathname } = useRouter();
  const { data: session } = useSession();
  const isCustomer = session?.user?.accountType === 'customer';
  const isAdmin = session?.user?.accountType === 'admin';

  const onOrders = starts(pathname, '/account/orders', '/account/track', '/track-order');
  const onWishlist = starts(pathname, '/wishlist', '/account/wishlist');

  const tabs = [
    { label: 'Home', href: '/', icon: House, active: pathname === '/' },
    { label: 'Bag', href: '/bag', icon: ShoppingBag, active: starts(pathname, '/bag', '/checkout'), count: cartCount },
    { label: 'Wishlist', href: '/wishlist', icon: Heart, active: onWishlist, count: wishlistCount },
    // A guest has no order list, but can still follow an order by its number.
    { label: 'Orders', href: isCustomer ? '/account/orders' : '/track-order', icon: Package, active: onOrders },
    {
      label: 'Account',
      href: isAdmin ? '/admin' : isCustomer ? '/account' : '/auth/login',
      icon: User,
      active: starts(pathname, '/account') && !onOrders && !onWishlist,
    },
  ];

  return (
    <nav aria-label="Quick links" className="pointer-events-none fixed inset-x-0 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 px-3 md:hidden">
      <ul className="pointer-events-auto mx-auto flex max-w-md items-stretch rounded-full border border-white/70 bg-white/70 px-1.5 py-1.5 shadow-[0_12px_32px_-10px_rgb(39_41_48/0.35)] ring-1 ring-ink/10 backdrop-blur-xl backdrop-saturate-150">
        {tabs.map(({ label, href, icon: Icon, active, count }) => (
          <li key={label} className="min-w-0 flex-1">
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              aria-label={count > 0 ? `${label} (${count})` : undefined}
              className="flex min-h-[3.25rem] flex-col items-center justify-center rounded-full"
            >
              <span className={`relative flex h-8 w-12 items-center justify-center rounded-full transition-colors max-[359px]:w-10 ${active ? 'bg-signal text-ink' : 'text-ink/75'}`}>
                <Icon size={20} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                {count > 0 ? (
                  <span aria-hidden="true" className="tabular absolute -top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {count > 99 ? '99+' : count}
                  </span>
                ) : null}
              </span>
              <span className={`mt-0.5 max-w-full truncate text-[11px] leading-tight ${active ? 'font-bold text-ink' : 'font-medium text-ink/75'}`}>{label}</span>
              <span aria-hidden="true" className={`mt-0.5 h-1 w-1 rounded-full ${active ? 'bg-signal' : 'bg-transparent'}`} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
