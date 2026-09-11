import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession, signOut } from 'next-auth/react';
import { User, LayoutDashboard, Package, MapPin, LogOut, Info, FileText, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';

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
  const router = useRouter();
  const { data: session } = useSession();

  const isSignedIn = !!session;

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handleSignOut = async () => {
    setIsOpen(false);
    await signOut({ redirect: false });
    toast.success('Signed out successfully');
    router.push('/');
  };

  const firstName = session?.user?.name ? session.user.name.split(' ')[0] : '';
  
  const items = !isSignedIn 
    ? SIGNED_OUT_ITEMS 
    : session?.user?.accountType === 'admin'
      ? [{ label: 'Admin Dashboard', href: '/admin', icon: LayoutDashboard }]
      : SIGNED_IN_ITEMS;

  const getAccountHref = () => {
    if (!isSignedIn) return '/auth/login';
    if (session?.user?.role === 'admin' || session?.user?.role === 'super_admin') return '/admin';
    return '/account';
  };

  return (
    <div className="relative" ref={ref} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <Link
        href={getAccountHref()}
        aria-label="Account"
        className="flex items-center gap-1.5 transition hover:text-[#FFD400]"
      >
        <User size={16} strokeWidth={1.75} />
        <span className="hidden md:inline">Account</span>
      </Link>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full z-50 mt-2 w-56 border-2 border-[#FFD400] bg-black shadow-xl hidden md:block"
          >
          <div className="relative py-1">
            {isSignedIn && (
              <div className="border-b border-white/15 px-4 pb-3 pt-2 mb-1">
                <p className="text-[9px] uppercase tracking-[0.2em] text-white/50">Hello,</p>
                <p className="font-['Archivo'] font-bold text-lg text-white mt-0.5">{firstName}</p>
              </div>
            )}

            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-[11px] uppercase tracking-[0.15em] text-white/80 transition hover:bg-white/10 hover:text-[#FFD400]"
                >
                  <Icon size={13} strokeWidth={1.75} />
                  {item.label}
                </Link>
              );
            })}

            {isSignedIn && (
              <>
                <div className="my-1 border-t border-white/15" />
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-3 px-4 py-3 text-[11px] uppercase tracking-[0.15em] text-white/80 transition hover:bg-white/10 hover:text-[#FFD400]"
                >
                  <LogOut size={13} strokeWidth={1.75} />
                  Logout
                </button>
              </>
            )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}