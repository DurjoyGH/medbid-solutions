import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useSession, signOut } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  LayoutDashboard, MapPin, Package, Navigation, Heart, Settings, LogOut, ChevronDown,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/account', icon: LayoutDashboard },
  { label: 'Manage Address', href: '/account/address', icon: MapPin },
  { label: 'My Orders', href: '/account/orders', icon: Package },
  { label: 'Track Order', href: '/account/track', icon: Navigation },
  { label: 'Wishlist', href: '/account/wishlist', icon: Heart },
  { label: 'Settings', href: '/account/settings', icon: Settings },
];

export default function AccountSidebar() {
  const router = useRouter();
  const { data: session } = useSession();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [profilePic, setProfilePic] = useState(session?.user?.image || null);
  const [profileName, setProfileName] = useState(session?.user?.name || 'User');

  useEffect(() => {
    if (session) {
      axios.get('/api/users/profile')
        .then((res) => {
          if (res.data.image) setProfilePic(res.data.image);
          if (res.data.name) setProfileName(res.data.name);
        })
        .catch(() => {});
    }
  }, [session]);

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    toast.success('Signed out successfully');
    router.push('/');
  };

  const active = NAV_ITEMS.find((item) =>
    item.href === '/account' ? router.pathname === '/account' : router.pathname.startsWith(item.href)
  );

  return (
    <aside>
      <div className="mb-6 flex items-center gap-4 border border-[#272930]/25 p-5">
        <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-black text-white text-sm font-bold">
          {profilePic ? (
            <Image src={profilePic} alt={profileName} fill className="object-cover" sizes="48px" />
          ) : (
            profileName.charAt(0).toUpperCase()
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-['Archivo'] font-bold text-base text-black">
            {profileName}
          </p>
          <p className="truncate text-[11px] text-black/50">
            {session?.user?.email || ''}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="flex w-full items-center justify-between border border-[#272930]/30 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#272930] lg:hidden"
      >
        <span>{active?.label ?? 'Menu'}</span>
        <ChevronDown
          size={14}
          strokeWidth={1.75}
          className={`transition-transform duration-200 ${isMobileOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <nav className={`mt-2 border border-[#272930]/25 lg:mt-0 ${isMobileOpen ? 'block' : 'hidden lg:block'}`}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/account'
              ? router.pathname === '/account'
              : router.pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3 border-b-2 border-black/10 px-5 py-4 text-[11px] font-bold uppercase tracking-[0.1em] transition last:border-b-0 ${
                isActive
                  ? 'bg-black text-[#FFD400]'
                  : 'text-black/70 hover:bg-black/5 hover:text-black'
              }`}
            >
              <Icon size={14} strokeWidth={1.75} />
              {item.label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 border-t-2 border-black px-5 py-4 text-[11px] font-bold uppercase tracking-[0.1em] text-black/70 transition hover:bg-black/5 hover:text-black"
        >
          <LogOut size={14} strokeWidth={1.75} />
          Logout
        </button>
      </nav>
    </aside>
  );
}