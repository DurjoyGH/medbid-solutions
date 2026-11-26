// components/account/AccountDropdown.jsx
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { User, LayoutDashboard, Package, MapPin, LogOut, Info, FileText, Shield } from 'lucide-react';
import { toast } from 'sonner';

const SIGNED_IN_ITEMS = [
  { label: 'Dashboard', href: '/account', icon: LayoutDashboard },
  { label: 'My Orders', href: '/account/orders', icon: Package },
  { label: 'Track Order', href: '/account/track', icon: MapPin },
];

const SIGNED_OUT_ITEMS = [
  { label: 'Sign In / Sign Up', href: '/auth/login', icon: User },
  { label: 'About Us', href: '/about', icon: Info },
  { label: 'Terms of Service', href: '/terms-of-service', icon: FileText },
  { label: 'Privacy Policy', href: '/privacy-policy', icon: Shield },
];

export default function AccountDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const timeoutRef = useRef(null);
  const { data: session } = useSession();
  const isSignedIn = !!session;

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const open = () => {
    clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };
  const scheduleClose = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 180);
  };

  const handleSignOut = async () => {
    setIsOpen(false);
    toast.success('Signed out successfully');
    await signOut({ callbackUrl: '/' });
  };

  const firstName = session?.user?.name ? session.user.name.split(' ')[0] : '';
  const items = !isSignedIn
    ? SIGNED_OUT_ITEMS
    : session?.user?.accountType === 'admin'
      ? [{ label: 'Admin Dashboard', href: '/admin', icon: LayoutDashboard }]
      : SIGNED_IN_ITEMS;

  const accountHref = !isSignedIn
    ? '/auth/login'
    : session?.user?.role === 'admin' || session?.user?.role === 'super_admin'
      ? '/admin'
      : '/account';

  return (
    <div
      className="relative"
      ref={ref}
      onMouseEnter={open}
      onMouseLeave={scheduleClose}
      onFocus={open}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget) && setIsOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}
    >
      <Link
        href={accountHref}
        aria-label={isSignedIn ? `Account, signed in as ${firstName}` : 'Account'}
        className="flex h-10 w-10 items-center justify-center gap-2 rounded-full bg-white text-sm font-medium text-ink shadow-lift ring-1 ring-ink/10 transition-colors hover:bg-ink hover:text-white max-[399px]:h-9 max-[399px]:w-9 sm:h-11 sm:w-11 lg:w-auto lg:px-4"
      >
        <User size={19} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        <span className="hidden max-w-[7rem] truncate lg:inline">{isSignedIn ? firstName || 'Account' : 'Account'}</span>
      </Link>

      <div
        className={`absolute right-0 top-full z-50 hidden w-60 pt-2 transition-[opacity,transform,visibility] duration-150 md:block ${
          isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
        }`}
      >
        <div className="menu-panel !p-0">
          {isSignedIn && (
            <div className="border-b border-ink/10 bg-mist px-4 py-3">
              <p className="text-xs text-ink/55">Hello,</p>
              <p className="truncate font-display text-lg font-extrabold tracking-tight text-ink">{firstName}</p>
            </div>
          )}
          <div className="p-1.5">
            {items.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className="menu-item"
              >
                <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                {label}
              </Link>
            ))}
            {isSignedIn && (
              <button
                type="button"
                onClick={handleSignOut}
                className="menu-item mt-0.5"
              >
                <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
